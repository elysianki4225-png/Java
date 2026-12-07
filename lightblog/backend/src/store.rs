//! SQLite persistence layer. A single connection guarded by a mutex is plenty
//! for a personal blog and keeps the dependency surface tiny.

use std::error::Error;
use std::sync::{Arc, Mutex};

use rusqlite::{params, Connection, OptionalExtension, Row};
use serde::{Deserialize, Serialize};

pub type Result<T, E = Box<dyn Error + Send + Sync>> = std::result::Result<T, E>;

const SCHEMA: &str = r#"
CREATE TABLE IF NOT EXISTS users (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    username     TEXT NOT NULL UNIQUE,
    password     TEXT NOT NULL,
    display_name TEXT NOT NULL,
    created_at   TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
    token     TEXT PRIMARY KEY,
    user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS posts (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    slug         TEXT NOT NULL UNIQUE,
    title        TEXT NOT NULL,
    summary      TEXT NOT NULL DEFAULT '',
    content      TEXT NOT NULL DEFAULT '',
    tags         TEXT NOT NULL DEFAULT '',
    cover        TEXT NOT NULL DEFAULT '',
    published    INTEGER NOT NULL DEFAULT 1,
    pinned       INTEGER NOT NULL DEFAULT 0,
    created_at   TEXT NOT NULL,
    updated_at   TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_posts_created ON posts(created_at DESC);
"#;

pub const DEFAULT_SETTINGS: &[(&str, &str)] = &[
    ("site_title", "轻博客"),
    ("site_subtitle", "Rust 驱动 · 轻量 · 毛玻璃"),
    ("site_description", "一个自托管的小博客。"),
    ("site_author", "站长"),
    ("site_avatar", ""),
    ("footer_text", "Powered by lightblog"),
];

#[derive(Clone)]
pub struct Store {
    db: Arc<Mutex<Connection>>,
}

#[derive(Debug, Clone, Serialize)]
pub struct User {
    pub id: i64,
    pub username: String,
    pub display_name: String,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct Post {
    pub id: i64,
    pub slug: String,
    pub title: String,
    pub summary: String,
    pub content: String,
    pub html: String,
    pub tags: Vec<String>,
    pub cover: String,
    pub published: bool,
    pub pinned: bool,
    pub created_at: String,
    pub updated_at: String,
    pub reading_minutes: u32,
}

/// Post without the rendered HTML, used for list endpoints.
#[derive(Debug, Clone, Serialize)]
pub struct PostSummary {
    pub id: i64,
    pub slug: String,
    pub title: String,
    pub summary: String,
    pub tags: Vec<String>,
    pub cover: String,
    pub published: bool,
    pub pinned: bool,
    pub created_at: String,
    pub updated_at: String,
    pub reading_minutes: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct PostInput {
    #[serde(default)]
    pub title: String,
    #[serde(default)]
    pub slug: String,
    #[serde(default)]
    pub summary: String,
    #[serde(default)]
    pub content: String,
    #[serde(default)]
    pub tags: Vec<String>,
    #[serde(default)]
    pub cover: String,
    #[serde(default = "default_true")]
    pub published: bool,
    #[serde(default)]
    pub pinned: bool,
}

fn default_true() -> bool {
    true
}

fn now() -> String {
    time::OffsetDateTime::now_utc()
        .format(&time::format_description::well_known::Rfc3339)
        .unwrap_or_else(|_| "1970-01-01T00:00:00Z".into())
}

fn split_tags(raw: &str) -> Vec<String> {
    raw.split(',')
        .map(|t| t.trim().to_string())
        .filter(|t| !t.is_empty())
        .collect()
}

fn join_tags(tags: &[String]) -> String {
    let mut seen: Vec<String> = Vec::new();
    for t in tags {
        let t = t.trim();
        if !t.is_empty() && !seen.iter().any(|s| s.eq_ignore_ascii_case(t)) {
            seen.push(t.chars().take(24).collect());
        }
    }
    seen.join(",")
}

pub fn render_markdown(src: &str) -> String {
    use pulldown_cmark::{html, Options, Parser};
    let mut opts = Options::empty();
    opts.insert(Options::ENABLE_TABLES);
    opts.insert(Options::ENABLE_STRIKETHROUGH);
    opts.insert(Options::ENABLE_TASKLISTS);
    opts.insert(Options::ENABLE_FOOTNOTES);
    opts.insert(Options::ENABLE_SMART_PUNCTUATION);
    let parser = Parser::new_ext(src, opts);
    let mut out = String::with_capacity(src.len() * 2);
    html::push_html(&mut out, parser);
    out
}

pub fn reading_minutes(markdown: &str) -> u32 {
    let cjk = markdown
        .chars()
        .filter(|c| matches!(c, '\u{4e00}'..='\u{9fff}' | '\u{3040}'..='\u{30ff}' | '\u{ac00}'..='\u{d7af}'))
        .count();
    let words = markdown.split_whitespace().count();
    // ~400 CJK chars or ~220 English words per minute.
    let minutes = (cjk as f64 / 400.0) + (words as f64 / 220.0);
    (minutes.ceil() as u32).max(1)
}

pub fn slugify(input: &str) -> String {
    let mut out = String::new();
    let mut last_dash = false;
    for ch in input.trim().chars() {
        let c = ch.to_ascii_lowercase();
        if c.is_ascii_alphanumeric() {
            out.push(c);
            last_dash = false;
        } else if (ch.is_alphanumeric()) && !c.is_ascii() {
            // Keep CJK etc. readable in URLs; they are percent-encoded by clients.
            out.push(ch);
            last_dash = false;
        } else if !last_dash && !out.is_empty() {
            out.push('-');
            last_dash = true;
        }
        if out.chars().count() >= 80 {
            break;
        }
    }
    let trimmed = out.trim_matches('-').to_string();
    if trimmed.is_empty() {
        let stamp = time::OffsetDateTime::now_utc().unix_timestamp();
        format!("post-{stamp}")
    } else {
        trimmed
    }
}

fn row_to_summary(row: &Row<'_>) -> rusqlite::Result<PostSummary> {
    let content: String = row.get("content")?;
    let tags_raw: String = row.get("tags")?;
    Ok(PostSummary {
        id: row.get("id")?,
        slug: row.get("slug")?,
        title: row.get("title")?,
        summary: row.get("summary")?,
        tags: split_tags(&tags_raw),
        cover: row.get("cover")?,
        published: row.get::<_, i64>("published")? != 0,
        pinned: row.get::<_, i64>("pinned")? != 0,
        created_at: row.get("created_at")?,
        updated_at: row.get("updated_at")?,
        reading_minutes: reading_minutes(&content),
    })
}

fn row_to_post(row: &Row<'_>) -> rusqlite::Result<Post> {
    let content: String = row.get("content")?;
    let tags_raw: String = row.get("tags")?;
    Ok(Post {
        id: row.get("id")?,
        slug: row.get("slug")?,
        title: row.get("title")?,
        summary: row.get("summary")?,
        html: render_markdown(&content),
        tags: split_tags(&tags_raw),
        cover: row.get("cover")?,
        published: row.get::<_, i64>("published")? != 0,
        pinned: row.get::<_, i64>("pinned")? != 0,
        created_at: row.get("created_at")?,
        updated_at: row.get("updated_at")?,
        reading_minutes: reading_minutes(&content),
        content,
    })
}

impl Store {
    pub fn open(path: &str) -> Result<Self> {
        let conn = Connection::open(path)?;
        conn.pragma_update(None, "journal_mode", "WAL")?;
        conn.pragma_update(None, "foreign_keys", "ON")?;
        conn.pragma_update(None, "synchronous", "NORMAL")?;
        conn.pragma_update(None, "busy_timeout", 5000)?;
        conn.execute_batch(SCHEMA)?;
        for (k, v) in DEFAULT_SETTINGS {
            conn.execute(
                "INSERT OR IGNORE INTO settings (key, value) VALUES (?1, ?2)",
                params![k, v],
            )?;
        }
        Ok(Self {
            db: Arc::new(Mutex::new(conn)),
        })
    }

    fn conn(&self) -> std::sync::MutexGuard<'_, Connection> {
        self.db.lock().unwrap_or_else(|e| e.into_inner())
    }

    // ---------- users & sessions ----------

    pub fn user_count(&self) -> Result<i64> {
        let c = self.conn();
        Ok(c.query_row("SELECT COUNT(*) FROM users", [], |r| r.get(0))?)
    }

    pub fn create_user(&self, username: &str, password_hash: &str, display: &str) -> Result<User> {
        let created = now();
        let c = self.conn();
        c.execute(
            "INSERT INTO users (username, password, display_name, created_at) VALUES (?1, ?2, ?3, ?4)",
            params![username, password_hash, display, created],
        )?;
        let id = c.last_insert_rowid();
        Ok(User {
            id,
            username: username.to_string(),
            display_name: display.to_string(),
            created_at: created,
        })
    }

    pub fn user_by_name(&self, username: &str) -> Result<Option<(User, String)>> {
        let c = self.conn();
        let mut stmt = c.prepare(
            "SELECT id, username, password, display_name, created_at FROM users WHERE username = ?1",
        )?;
        let found = stmt
            .query_row(params![username], |r| {
                Ok((
                    User {
                        id: r.get(0)?,
                        username: r.get(1)?,
                        display_name: r.get(3)?,
                        created_at: r.get(4)?,
                    },
                    r.get::<_, String>(2)?,
                ))
            })
            .optional()?;
        Ok(found)
    }

    pub fn create_session(&self, token: &str, user_id: i64, ttl_secs: i64) -> Result<()> {
        let created = time::OffsetDateTime::now_utc();
        let expires = created + time::Duration::seconds(ttl_secs);
        let fmt = &time::format_description::well_known::Rfc3339;
        let c = self.conn();
        c.execute("DELETE FROM sessions WHERE expires_at < ?1", params![now()])?;
        c.execute(
            "INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?1, ?2, ?3, ?4)",
            params![
                token,
                user_id,
                created.format(fmt)?,
                expires.format(fmt)?
            ],
        )?;
        Ok(())
    }

    pub fn user_by_session(&self, token: &str) -> Result<Option<User>> {
        let c = self.conn();
        let mut stmt = c.prepare(
            "SELECT u.id, u.username, u.display_name, u.created_at
             FROM sessions s JOIN users u ON u.id = s.user_id
             WHERE s.token = ?1 AND s.expires_at > ?2",
        )?;
        let found = stmt
            .query_row(params![token, now()], |r| {
                Ok(User {
                    id: r.get(0)?,
                    username: r.get(1)?,
                    display_name: r.get(2)?,
                    created_at: r.get(3)?,
                })
            })
            .optional()?;
        Ok(found)
    }

    pub fn delete_session(&self, token: &str) -> Result<()> {
        self.conn()
            .execute("DELETE FROM sessions WHERE token = ?1", params![token])?;
        Ok(())
    }

    pub fn change_password(&self, user_id: i64, password_hash: &str) -> Result<()> {
        let c = self.conn();
        c.execute(
            "UPDATE users SET password = ?1 WHERE id = ?2",
            params![password_hash, user_id],
        )?;
        c.execute("DELETE FROM sessions WHERE user_id = ?1", params![user_id])?;
        Ok(())
    }

    // ---------- settings ----------

    pub fn settings(&self) -> Result<Vec<(String, String)>> {
        let c = self.conn();
        let mut stmt = c.prepare("SELECT key, value FROM settings ORDER BY key")?;
        let rows = stmt
            .query_map([], |r| Ok((r.get::<_, String>(0)?, r.get::<_, String>(1)?)))?
            .collect::<rusqlite::Result<Vec<_>>>()?;
        Ok(rows)
    }

    pub fn set_setting(&self, key: &str, value: &str) -> Result<()> {
        self.conn().execute(
            "INSERT INTO settings (key, value) VALUES (?1, ?2)
             ON CONFLICT(key) DO UPDATE SET value = excluded.value",
            params![key, value],
        )?;
        Ok(())
    }

    pub fn get_setting(&self, key: &str) -> Option<String> {
        let c = self.conn();
        c.query_row(
            "SELECT value FROM settings WHERE key = ?1",
            params![key],
            |r| r.get(0),
        )
        .optional()
        .ok()
        .flatten()
    }

    // ---------- posts ----------

    pub fn list_posts(&self, include_drafts: bool) -> Result<Vec<PostSummary>> {
        let c = self.conn();
        let sql = if include_drafts {
            "SELECT * FROM posts ORDER BY pinned DESC, created_at DESC"
        } else {
            "SELECT * FROM posts WHERE published = 1 ORDER BY pinned DESC, created_at DESC"
        };
        let mut stmt = c.prepare(sql)?;
        let rows = stmt
            .query_map([], row_to_summary)?
            .collect::<rusqlite::Result<Vec<_>>>()?;
        Ok(rows)
    }

    pub fn get_post_by_slug(&self, slug: &str, include_drafts: bool) -> Result<Option<Post>> {
        let c = self.conn();
        let sql = if include_drafts {
            "SELECT * FROM posts WHERE slug = ?1"
        } else {
            "SELECT * FROM posts WHERE slug = ?1 AND published = 1"
        };
        let mut stmt = c.prepare(sql)?;
        let found = stmt.query_row(params![slug], row_to_post).optional()?;
        Ok(found)
    }

    pub fn get_post_by_id(&self, id: i64) -> Result<Option<Post>> {
        let c = self.conn();
        let mut stmt = c.prepare("SELECT * FROM posts WHERE id = ?1")?;
        Ok(stmt.query_row(params![id], row_to_post).optional()?)
    }

    fn unique_slug(&self, conn: &Connection, wanted: &str, ignore_id: Option<i64>) -> Result<String> {
        let base = slugify(wanted);
        let mut candidate = base.clone();
        let mut n = 2;
        loop {
            let exists: Option<i64> = conn
                .query_row(
                    "SELECT id FROM posts WHERE slug = ?1 AND id IS NOT ?2",
                    params![candidate, ignore_id],
                    |r| r.get(0),
                )
                .optional()?;
            if exists.is_none() {
                return Ok(candidate);
            }
            candidate = format!("{base}-{n}");
            n += 1;
        }
    }

    pub fn create_post(&self, input: &PostInput) -> Result<Post> {
        let c = self.conn();
        let stamp = now();
        let title = if input.title.trim().is_empty() {
            "无标题".to_string()
        } else {
            input.title.trim().to_string()
        };
        let wanted = if input.slug.trim().is_empty() {
            title.clone()
        } else {
            input.slug.clone()
        };
        let slug = self.unique_slug(&c, &wanted, None)?;
        let summary = if input.summary.trim().is_empty() {
            let plain: String = input
                .content
                .lines()
                .filter(|l| !l.trim_start().starts_with('#') && !l.trim().is_empty())
                .collect::<Vec<_>>()
                .join(" ");
            plain.chars().take(140).collect()
        } else {
            input.summary.trim().to_string()
        };
        c.execute(
            "INSERT INTO posts (slug, title, summary, content, tags, cover, published, pinned, created_at, updated_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?9)",
            params![
                slug,
                title,
                summary,
                input.content,
                join_tags(&input.tags),
                input.cover,
                input.published as i64,
                input.pinned as i64,
                stamp
            ],
        )?;
        let id = c.last_insert_rowid();
        drop(c);
        Ok(self.get_post_by_id(id)?.expect("post just inserted"))
    }

    pub fn update_post(&self, id: i64, input: &PostInput) -> Result<Option<Post>> {
        let existing = match self.get_post_by_id(id)? {
            Some(p) => p,
            None => return Ok(None),
        };
        let c = self.conn();
        let wanted = if input.slug.trim().is_empty() {
            existing.slug.clone()
        } else {
            input.slug.clone()
        };
        let slug = self.unique_slug(&c, &wanted, Some(id))?;
        let title = if input.title.trim().is_empty() {
            existing.title.clone()
        } else {
            input.title.trim().to_string()
        };
        let summary = if input.summary.trim().is_empty() {
            let plain: String = input
                .content
                .lines()
                .filter(|l| !l.trim_start().starts_with('#') && !l.trim().is_empty())
                .collect::<Vec<_>>()
                .join(" ");
            plain.chars().take(140).collect()
        } else {
            input.summary.trim().to_string()
        };
        c.execute(
            "UPDATE posts SET slug=?1, title=?2, summary=?3, content=?4, tags=?5, cover=?6,
             published=?7, pinned=?8, updated_at=?9 WHERE id=?10",
            params![
                slug,
                title,
                summary,
                input.content,
                join_tags(&input.tags),
                input.cover,
                input.published as i64,
                input.pinned as i64,
                now(),
                id
            ],
        )?;
        drop(c);
        self.get_post_by_id(id)
    }

    pub fn delete_post(&self, id: i64) -> Result<bool> {
        let n = self
            .conn()
            .execute("DELETE FROM posts WHERE id = ?1", params![id])?;
        Ok(n > 0)
    }
}
