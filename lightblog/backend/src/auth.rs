//! Password hashing (PBKDF2-HMAC-SHA256), session tokens and cookies.

use base64::engine::general_purpose::STANDARD_NO_PAD;
use base64::Engine as _;
use hmac::{Hmac, Mac};
use sha2::Sha256;

type HmacSha256 = Hmac<Sha256>;

const ITERATIONS: u32 = 120_000;
pub const COOKIE_NAME: &str = "lb_session";
pub const SESSION_TTL_SECS: i64 = 60 * 60 * 24 * 14;

fn b64(bytes: &[u8]) -> String {
    STANDARD_NO_PAD.encode(bytes)
}

fn unb64(text: &str) -> Option<Vec<u8>> {
    STANDARD_NO_PAD.decode(text).ok()
}

fn random_bytes(n: usize) -> Vec<u8> {
    let mut buf = vec![0u8; n];
    getrandom::getrandom(&mut buf).expect("os rng");
    buf
}

fn pbkdf2(password: &[u8], salt: &[u8], iterations: u32, out_len: usize) -> Vec<u8> {
    let mut out: Vec<u8> = Vec::with_capacity(out_len);
    let mut block: u32 = 1;
    while out.len() < out_len {
        let mut message = salt.to_vec();
        message.extend_from_slice(&block.to_be_bytes());
        let mut mac = HmacSha256::new_from_slice(password).expect("hmac accepts any key length");
        mac.update(&message);
        let mut u = mac.finalize().into_bytes();
        let mut t = u;
        for _ in 1..iterations {
            let mut mac = HmacSha256::new_from_slice(password).expect("hmac");
            mac.update(&u);
            u = mac.finalize().into_bytes();
            for (a, b) in t.iter_mut().zip(u.iter()) {
                *a ^= b;
            }
        }
        let need = (out_len - out.len()).min(t.len());
        out.extend_from_slice(&t[..need]);
        block += 1;
    }
    out
}

/// Format: `pbkdf2$sha256$<iterations>$<salt>$<hash>`
pub fn hash_password(password: &str) -> String {
    let salt = random_bytes(16);
    let hash = pbkdf2(password.as_bytes(), &salt, ITERATIONS, 32);
    format!(
        "pbkdf2$sha256${}${}${}",
        ITERATIONS,
        b64(&salt),
        b64(&hash)
    )
}

pub fn verify_password(password: &str, stored: &str) -> bool {
    let parts: Vec<&str> = stored.split('$').collect();
    if parts.len() != 5 || parts[0] != "pbkdf2" || parts[1] != "sha256" {
        return false;
    }
    let iterations = match parts[2].parse::<u32>() {
        Ok(v) if (1_000..=2_000_000).contains(&v) => v,
        _ => return false,
    };
    let (salt, hash) = match (unb64(parts[3]), unb64(parts[4])) {
        (Some(s), Some(h)) => (s, h),
        _ => return false,
    };
    let candidate = pbkdf2(password.as_bytes(), &salt, iterations, hash.len());
    constant_time_eq(&candidate, &hash)
}

fn constant_time_eq(a: &[u8], b: &[u8]) -> bool {
    if a.len() != b.len() {
        return false;
    }
    let mut diff = 0u8;
    for (x, y) in a.iter().zip(b.iter()) {
        diff |= x ^ y;
    }
    diff == 0
}

pub fn new_token() -> String {
    b64(&random_bytes(32))
}

/// Very small in-memory login throttle: 8 failures per 10 minutes per key.
pub struct LoginThrottle {
    inner: std::sync::Mutex<std::collections::HashMap<String, (u32, std::time::Instant)>>,
}

impl LoginThrottle {
    pub fn new() -> Self {
        Self {
            inner: std::sync::Mutex::new(std::collections::HashMap::new()),
        }
    }

    pub fn allowed(&self, key: &str) -> bool {
        let mut map = self.inner.lock().unwrap_or_else(|e| e.into_inner());
        match map.get(key) {
            Some((count, since)) if since.elapsed().as_secs() < 600 => *count < 8,
            Some(_) => {
                map.remove(key);
                true
            }
            None => true,
        }
    }

    pub fn record_failure(&self, key: &str) {
        let mut map = self.inner.lock().unwrap_or_else(|e| e.into_inner());
        let entry = map
            .entry(key.to_string())
            .or_insert((0, std::time::Instant::now()));
        if entry.1.elapsed().as_secs() >= 600 {
            *entry = (1, std::time::Instant::now());
        } else {
            entry.0 += 1;
        }
        if map.len() > 4096 {
            map.retain(|_, (_, since)| since.elapsed().as_secs() < 600);
        }
    }

    pub fn record_success(&self, key: &str) {
        let mut map = self.inner.lock().unwrap_or_else(|e| e.into_inner());
        map.remove(key);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hash_roundtrip() {
        let h = hash_password("correct horse battery staple");
        assert!(verify_password("correct horse battery staple", &h));
        assert!(!verify_password("wrong", &h));
        assert!(!verify_password("x", "garbage"));
    }

    #[test]
    fn tokens_are_unique() {
        assert_ne!(new_token(), new_token());
    }
}
