//! JSON API + static file serving.

use std::path::{Component, Path, PathBuf};

use axum::body::Bytes;
use axum::extract::{Path as AxPath, Query, Request, State};
use axum::http::{header, HeaderMap, StatusCode};
use axum::response::{IntoResponse, Response};
use axum::routing::get;
use axum::Json;
use serde::Deserialize;
use serde_json::{json, Value};

use crate::auth::{self, LoginThrottle, COOKIE_NAME, SESSION_TTL_SECS};
use crate::http::{
    clear_cookie, client_ip, cookie, internal, is_https, json_ok, parse_json, session_cookie,
    ApiError,
};
use crate::store::{PostInput, Store, User};
use crate::AppState;

#[derive(Clone)]
pub struct WebState {
    pub app: AppState,
    pub web_dir: String,
}

// ---------------------------------------------------------------- middleware

/// Resolve the session cookie to a user; used by every admin handler.
fn current_user(state: &WebState, headers: &HeaderMap) -> Result<User, ApiError> {
    let token = cookie(headers, COOKIE_NAME).ok_or_else(ApiError::unauthorized)?;
    state
        .app
        .store
        .user_by_session(&token)
        .map_err(internal)?
        .ok_or_else(ApiError::unauthorized)
}

// ---------------------------------------------------------------- bootstrap

pub fn bootstrap_admin(store: &Store) -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
    if store.user_count()? > 0 {
        return Ok(());
    }
    let username = std::env::var("LIGHTBLOG_ADMIN_USER").unwrap_or_else(|_| "admin".into());
    let (password, generated) = match std::env::var("LIGHTBLOG_BOOTSTRAP_ADMIN") {
        Ok(p) if !p.trim().is_empty() => (p, false),
        _ => (auth::new_token().chars().take(18).collect::<String>(), true),
    };
    let hash = auth::hash_password(&password);
    store.create_user(&username, &hash, &username)?;
    if generated {
        println!("┌──────────────────────────────────────────────");
        println!("│ 已创建管理员账号：{username}");
        println!("│ 初始密码：{password}");
        println!("│ 请登录后台后立即修改密码（设置 → 修改密码）。");
        println!("└──────────────────────────────────────────────");
        let _ = std::fs::write(
            "data/initial-admin.txt",
            format!("username: {username}\npassword: {password}\n"),
        );
    }
    Ok(())
}

// ---------------------------------------------------------------- handlers

pub async fn health() -> Json<Value> {
    Json(json!({ "ok": true, "version": env!("CARGO_PKG_VERSION") }))
}

pub async fn setup_status(State(s): State<WebState>) -> Result<Json<Value>, ApiError> {
    let count = s.app.store.user_count().map_err(internal)?;
    Ok(Json(json!({ "needs_setup": count == 0 })))
}

#[derive(Deserialize)]
struct SetupBody {
    username: String,
    password: String,
}

pub async fn setup_create(
    State(s): State<WebState>,
    headers: HeaderMap,
    body: Bytes,
) -> Result<Response, ApiError> {
    if s.app.store.user_count().map_err(internal)? > 0 {
        return Err(ApiError(
            StatusCode::CONFLICT,
            "管理员账号已存在".into(),
        ));
    }
    let body: SetupBody = parse_json(&body)?;
    let username = body.username.trim().to_string();
    if username.len() < 2 || username.len() > 32 || username.contains(char::is_whitespace) {
        return Err(ApiError::bad_request("用户名需为 2–32 个字符且不含空格"));
    }
    if body.password.chars().count() < 8 {
        return Err(ApiError::bad_request("密码至少需要 8 个字符"));
    }
    let hash = auth::hash_password(&body.password);
    let user = s
        .app
        .store
        .create_user(&username, &hash, &username)
        .map_err(|e| ApiError::bad_request(format!("创建失败：{e}")))?;
    issue_session(&s, &headers, &user, true)
}

#[derive(Deserialize)]
struct LoginBody {
    username: String,
    password: String,
}

pub async fn login(
    State(s): State<WebState>,
    headers: HeaderMap,
    body: Bytes,
) -> Result<Response, ApiError> {
    let body: LoginBody = parse_json(&body)?;
    let ip = client_ip(&headers, None);
    let key = format!("{ip}|{}", body.username.to_lowercase());
    let lock: &LoginThrottle = &s.app.throttle;
    if !lock.allowed(&key) {
        return Err(ApiError(
            StatusCode::TOO_MANY_REQUESTS,
            "尝试次数过多，请 10 分钟后再试".into(),
        ));
    }
    let found = s
        .app
        .store
        .user_by_name(body.username.trim())
        .map_err(internal)?;
    let (user, hash) = match found {
        Some(v) if auth::verify_password(&body.password, &v.1) => v,
        _ => {
            lock.record_failure(&key);
            // Fixed delay blunts trivial timing guesses without holding a lock.
            tokio::time::sleep(std::time::Duration::from_millis(250)).await;
            return Err(ApiError(StatusCode::UNAUTHORIZED, "用户名或密码错误".into()));
        }
    };
    lock.record_success(&key);
    issue_session(&s, &headers, &user, is_https(&headers) || s.app.trust_proxy)
}

fn issue_session(
    s: &WebState,
    headers: &HeaderMap,
    user: &User,
    secure: bool,
) -> Result<Response, ApiError> {
    let token = auth::new_token();
    s.app
        .store
        .create_session(&token, user.id, SESSION_TTL_SECS)
        .map_err(internal)?;
    let mut res = Json(json!({ "user": user })).into_response();
    let cookie = session_cookie(&token, SESSION_TTL_SECS, secure && is_https(headers));
    res.headers_mut().insert(
        header::SET_COOKIE,
        cookie.parse().map_err(internal)?,
    );
    res.headers_mut().insert(
        header::CACHE_CONTROL,
        "no-store".parse().map_err(internal)?,
    );
    Ok(res)
}

pub async fn logout(State(s): State<WebState>, headers: HeaderMap) -> Response {
    if let Some(token) = cookie(&headers, COOKIE_NAME) {
        let _ = s.app.store.delete_session(&token);
    }
    let mut res = json_ok();
    if let Ok(v) = clear_cookie().parse() {
        res.headers_mut().insert(header::SET_COOKIE, v);
    }
    res
}

pub async fn me(
    State(s): State<WebState>,
    headers: HeaderMap,
) -> Result<Json<Value>, ApiError> {
    let user = current_user(&s, &headers)?;
    Ok(Json(json!({ "user": user })))
}

#[derive(Deserialize)]
struct PasswordBody {
    current: String,
    next: String,
}

pub async fn change_password(
    State(s): State<WebState>,
    headers: HeaderMap,
    req: Request,
) -> Result<Response, ApiError> {
    let user = current_user(&s, &headers)?;
    let bytes = axum::body::to_bytes(req.into_body(), crate::http::MAX_BODY)
        .await
        .map_err(|_| ApiError::bad_request("请求体读取失败"))?;
    let body: PasswordBody = parse_json(&bytes)?;
    if body.next.chars().count() < 8 {
        return Err(ApiError::bad_request("新密码至少需要 8 个字符"));
    }
    let found = s
        .app
        .store
        .user_by_name(&user.username)
        .map_err(internal)?
        .ok_or_else(ApiError::unauthorized)?;
    if !auth::verify_password(&body.current, &found.1) {
        return Err(ApiError::bad_request("当前密码不正确"));
    }
    let hash = auth::hash_password(&body.next);
    s.app
        .store
        .change_password(user.id, &hash)
        .map_err(internal)?;
    Ok(json_ok())
}

pub async fn site_public(State(s): State<WebState>) -> Result<Json<Value>, ApiError> {
    let settings = s.app.store.settings().map_err(internal)?;
    Ok(Json(json!({ "settings": as_map(settings) })))
}

fn as_map(pairs: Vec<(String, String)>) -> Value {
    let mut map = serde_json::Map::new();
    for (k, v) in pairs {
        map.insert(k, Value::String(v));
    }
    Value::Object(map)
}

#[derive(Deserialize)]
struct ListQuery {
    #[serde(default)]
    page: Option<u32>,
    #[serde(default)]
    tag: Option<String>,
    #[serde(default)]
    q: Option<String>,
    #[serde(default)]
    include_drafts: Option<bool>,
}

pub async fn posts_list(
    State(s): State<WebState>,
    headers: HeaderMap,
    Query(q): Query<ListQuery>,
) -> Result<Json<Value>, ApiError> {
    // Drafts are only visible to a logged-in admin.
    let logged_in = cookie(&headers, COOKIE_NAME)
        .and_then(|t| s.app.store.user_by_session(&t).ok().flatten())
        .is_some();
    let include_drafts = q.include_drafts.unwrap_or(false) && logged_in;
    let mut posts = s.app.store.list_posts(include_drafts).map_err(internal)?;

    if let Some(tag) = q.tag.as_deref().filter(|t| !t.trim().is_empty()) {
        posts.retain(|p| p.tags.iter().any(|t| t.eq_ignore_ascii_case(tag.trim())));
    }
    if let Some(needle) = q.q.as_deref().filter(|t| !t.trim().is_empty()) {
        let needle = needle.trim().to_lowercase();
        posts.retain(|p| {
            p.title.to_lowercase().contains(&needle)
                || p.summary.to_lowercase().contains(&needle)
                || p.tags.iter().any(|t| t.to_lowercase().contains(&needle))
        });
    }

    let per_page: usize = 6;
    let total = posts.len();
    let page = q.page.unwrap_or(1).max(1) as usize;
    let start = (page - 1) * per_page;
    let items: Vec<_> = posts.into_iter().skip(start).take(per_page).collect();

    Ok(Json(json!({
        "items": items,
        "total": total,
        "page": page,
        "per_page": per_page,
        "pages": (total + per_page - 1) / per_page.max(1),
    })))
}

pub async fn tags_public(
    State(s): State<WebState>,
    headers: HeaderMap,
) -> Result<Json<Value>, ApiError> {
    let logged_in = cookie(&headers, COOKIE_NAME)
        .and_then(|t| s.app.store.user_by_session(&t).ok().flatten())
        .is_some();
    let posts = s.app.store.list_posts(logged_in).map_err(internal)?;
    let mut tags: Vec<(String, usize)> = Vec::new();
    for p in &posts {
        for t in &p.tags {
            match tags.iter_mut().find(|(name, _)| name.eq_ignore_ascii_case(t)) {
                Some((_, n)) => *n += 1,
                None => tags.push((t.clone(), 1)),
            }
        }
    }
    tags.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)));
    Ok(Json(json!({
        "tags": tags.into_iter().map(|(tag, count)| json!({ "tag": tag, "count": count })).collect::<Vec<_>>(),
        "total_posts": posts.len(),
    })))
}

pub async fn post_detail(
    State(s): State<WebState>,
    headers: HeaderMap,
    AxPath(slug): AxPath<String>,
) -> Result<Json<Value>, ApiError> {
    let logged_in = cookie(&headers, COOKIE_NAME)
        .and_then(|t| s.app.store.user_by_session(&t).ok().flatten())
        .is_some();
    let post = s
        .app
        .store
        .get_post_by_slug(&slug, logged_in)
        .map_err(internal)?
        .ok_or_else(|| ApiError::not_found("文章不存在"))?;
    Ok(Json(json!({ "post": post })))
}

pub async fn overview(
    State(s): State<WebState>,
    headers: HeaderMap,
) -> Result<Json<Value>, ApiError> {
    let user = current_user(&s, &headers)?;
    let posts = s.app.store.list_posts(true).map_err(internal)?;
    let published = posts.iter().filter(|p| p.published).count();
    let drafts = posts.len() - published;
    let mut tags: Vec<(String, usize)> = Vec::new();
    for p in &posts {
        for t in &p.tags {
            match tags.iter_mut().find(|(name, _)| name.eq_ignore_ascii_case(t)) {
                Some((_, n)) => *n += 1,
                None => tags.push((t.clone(), 1)),
            }
        }
    }
    tags.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)));
    Ok(Json(json!({
        "stats": {
            "posts": posts.len(),
            "published": published,
            "drafts": drafts,
            "tags": tags.len(),
        },
        "top_tags": tags.into_iter().take(8).map(|(t, n)| json!({"tag": t, "count": n})).collect::<Vec<_>>(),
        "recent": posts.into_iter().take(5).collect::<Vec<_>>(),
        "user": user,
    })))
}

pub async fn admin_posts(
    State(s): State<WebState>,
    Query(q): Query<ListQuery>,
) -> Result<Json<Value>, ApiError> {
    let mut posts = s.app.store.list_posts(true).map_err(internal)?;
    if let Some(needle) = q.q.as_deref().filter(|t| !t.trim().is_empty()) {
        let needle = needle.trim().to_lowercase();
        posts.retain(|p| p.title.to_lowercase().contains(&needle) || p.slug.to_lowercase().contains(&needle));
    }
    if let Some(tag) = q.tag.as_deref().filter(|t| !t.trim().is_empty()) {
        posts.retain(|p| p.tags.iter().any(|t| t.eq_ignore_ascii_case(tag.trim())));
    }
    if matches!(q.include_drafts, Some(false)) {
        posts.retain(|p| p.published);
    }
    Ok(Json(json!({ "items": posts })))
}

pub async fn admin_post(
    State(s): State<WebState>,
    AxPath(id): AxPath<i64>,
) -> Result<Json<Value>, ApiError> {
    let post = s
        .app
        .store
        .get_post_by_id(id)
        .map_err(internal)?
        .ok_or_else(|| ApiError::not_found("文章不存在"))?;
    Ok(Json(json!({ "post": post })))
}

pub async fn admin_create(
    State(s): State<WebState>,
    body: Bytes,
) -> Result<Response, ApiError> {
    let input: PostInput = parse_json(&body)?;
    let post = s
        .app
        .store
        .create_post(&input)
        .map_err(|e| ApiError::bad_request(format!("保存失败：{e}")))?;
    Ok((StatusCode::CREATED, Json(json!({ "post": post }))).into_response())
}

pub async fn admin_update(
    State(s): State<WebState>,
    AxPath(id): AxPath<i64>,
    body: Bytes,
) -> Result<Json<Value>, ApiError> {
    let input: PostInput = parse_json(&body)?;
    let post = s
        .app
        .store
        .update_post(id, &input)
        .map_err(|e| ApiError::bad_request(format!("保存失败：{e}")))?
        .ok_or_else(|| ApiError::not_found("文章不存在"))?;
    Ok(Json(json!({ "post": post })))
}

pub async fn admin_delete(
    State(s): State<WebState>,
    AxPath(id): AxPath<i64>,
) -> Result<Json<Value>, ApiError> {
    let removed = s.app.store.delete_post(id).map_err(internal)?;
    if !removed {
        return Err(ApiError::not_found("文章不存在"));
    }
    Ok(Json(json!({ "ok": true })))
}

pub async fn preview_markdown(body: Bytes) -> Result<Json<Value>, ApiError> {
    #[derive(Deserialize)]
    struct Body {
        #[serde(default)]
        markdown: String,
    }
    let Body { markdown } = parse_json(&body)?;
    Ok(Json(json!({ "html": crate::store::render_markdown(&markdown) })))
}

pub async fn admin_settings(State(s): State<WebState>) -> Result<Json<Value>, ApiError> {
    let settings = s.app.store.settings().map_err(internal)?;
    Ok(Json(json!({ "settings": as_map(settings) })))
}

pub async fn admin_set_setting(
    State(s): State<WebState>,
    AxPath(key): AxPath<String>,
    body: Bytes,
) -> Result<Json<Value>, ApiError> {
    #[derive(Deserialize)]
    struct Body {
        value: String,
    }
    let Body { value } = parse_json(&body)?;
    if !matches!(
        key.as_str(),
        "site_title" | "site_subtitle" | "site_description" | "site_author" | "site_avatar" | "footer_text"
    ) {
        return Err(ApiError::bad_request("未知设置项"));
    }
    s.app.store.set_setting(&key, &value).map_err(internal)?;
    Ok(Json(json!({ "ok": true, "key": key, "value": value })))
}

pub async fn admin_export(State(s): State<WebState>) -> Result<Response, ApiError> {
    let posts = s.app.store.list_posts(true).map_err(internal)?;
    let settings = s.app.store.settings().map_err(internal)?;
    let export = json!({
        "exported_at": time::OffsetDateTime::now_utc().to_string(),
        "settings": as_map(settings),
        "posts": posts,
    });
    let mut res = Json(export).into_response();
    res.headers_mut().insert(
        header::CONTENT_DISPOSITION,
        "attachment; filename=\"lightblog-export.json\""
            .parse()
            .map_err(internal)?,
    );
    Ok(res)
}

// ---------------------------------------------------------------- static files

pub async fn serve_admin() -> Response {
    Response::builder()
        .status(StatusCode::FOUND)
        .header(header::LOCATION, "/admin/")
        .body(axum::body::Body::empty())
        .unwrap_or_else(|_| StatusCode::INTERNAL_SERVER_ERROR.into_response())
}

pub async fn serve_static(State(s): State<WebState>, req: Request) -> Response {
    let raw_path = req.uri().path();
    let path = sanitize(raw_path);
    let root = PathBuf::from(&s.web_dir);

    let mut candidates: Vec<PathBuf> = Vec::new();
    if path.is_empty() {
        candidates.push(PathBuf::from("index.html"));
    } else if raw_path.starts_with("/admin") {
        candidates.push(PathBuf::from("admin").join("index.html"));
    } else if path.ends_with(".html") || path.contains('.') {
        candidates.push(path.clone());
    } else {
        candidates.push(path.join("index.html"));
        candidates.push(path.clone());
        // SPA-ish fallback for clean URLs such as /post/<slug>.
        candidates.push(PathBuf::from("index.html"));
    }

    for candidate in candidates {
        let full = root.join(&candidate);
        if let Ok(meta) = std::fs::metadata(&full) {
            if meta.is_file() {
                return match tokio::fs::read(&full).await {
                    Ok(bytes) => {
                        let mime = mime_for(&candidate);
                        let cache = if candidate.extension().is_some()
                            && !candidate.to_string_lossy().ends_with(".html")
                        {
                            "public, max-age=86400"
                        } else {
                            "no-cache"
                        };
                        let mut res = Response::new(axum::body::Body::from(bytes));
                        res.headers_mut()
                            .insert(header::CONTENT_TYPE, mime.parse().expect("valid mime"));
                        res.headers_mut()
                            .insert(header::CACHE_CONTROL, cache.parse().expect("valid header"));
                        res.headers_mut().insert(
                            header::X_CONTENT_TYPE_OPTIONS,
                            "nosniff".parse().expect("valid header"),
                        );
                        res
                    }
                    Err(e) => internal(e).into_response(),
                };
            }
        }
    }
    ApiError::not_found("页面不存在").into_response()
}

/// Reject `..`, absolute paths and hidden segments before touching the disk.
fn sanitize(raw: &str) -> PathBuf {
    let decoded = percent_encoding::percent_decode_str(raw)
        .decode_utf8_lossy()
        .to_string();
    let mut out = PathBuf::new();
    for comp in Path::new(decoded.trim_start_matches('/')).components() {
        if let Component::Normal(seg) = comp {
            let seg = seg.to_string_lossy();
            if seg.starts_with('.') || seg.contains('\\') {
                continue;
            }
            out.push(seg.as_ref());
        }
    }
    out
}

fn mime_for(path: &Path) -> &'static str {
    match path
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("")
        .to_ascii_lowercase()
        .as_str()
    {
        "html" | "htm" => "text/html; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "js" | "mjs" => "text/javascript; charset=utf-8",
        "json" => "application/json; charset=utf-8",
        "svg" => "image/svg+xml",
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "webp" => "image/webp",
        "gif" => "image/gif",
        "ico" => "image/x-icon",
        "txt" => "text/plain; charset=utf-8",
        "woff2" => "font/woff2",
        "woff" => "font/woff",
        "map" => "application/json",
        _ => "application/octet-stream",
    }
}
