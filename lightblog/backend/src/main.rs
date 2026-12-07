//! lightblog — a tiny, dependency-light personal blog backend.
//!
//! Serves the public blog UI and the admin dashboard from `./web`, keeps posts
//! in SQLite and exposes a small JSON API under `/api`.
//!
//! Environment:
//!   LIGHTBLOG_ADDR      listen address (default 127.0.0.1:8787)
//!   LIGHTBLOG_DATA      data directory, holds lightblog.db (default ./data)
//!   LIGHTBLOG_WEB       static asset directory (default ./web)
//!   LIGHTBLOG_BOOTSTRAP_ADMIN  initial admin password (only for first run)
//!   LIGHTBLOG_ADMIN_USER       initial admin username (default admin)
//!   LIGHTBLOG_TRUST_PROXY  set to 1 when running behind nginx/caddy/cloudflared
//!   RUST_LOG            tracing filter (default info)

mod api;
mod auth;
mod http;
mod store;

use std::net::SocketAddr;
use std::sync::Arc;

use axum::routing::{get, post, put};
use axum::Router;
use tower_http::limit::RequestBodyLimitLayer;
use tower_http::trace::TraceLayer;

#[derive(Clone)]
pub struct AppState {
    pub store: store::Store,
    pub throttle: Arc<auth::LoginThrottle>,
    pub trust_proxy: bool,
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "lightblog=info,tower_http=warn".into()),
        )
        .init();

    let addr = std::env::var("LIGHTBLOG_ADDR").unwrap_or_else(|_| "127.0.0.1:8787".into());
    let data_dir = std::env::var("LIGHTBLOG_DATA").unwrap_or_else(|_| "data".into());
    let web_dir = std::env::var("LIGHTBLOG_WEB").unwrap_or_else(|_| "web".into());
    let trust_proxy = matches!(
        std::env::var("LIGHTBLOG_TRUST_PROXY").as_deref(),
        Ok("1") | Ok("true")
    );

    if let Err(e) = std::fs::create_dir_all(&data_dir) {
        eprintln!("无法创建数据目录 {data_dir}: {e}");
        std::process::exit(1);
    }
    if !std::path::Path::new(&web_dir).join("index.html").exists() {
        eprintln!("找不到前端文件：{web_dir}/index.html（可用 LIGHTBLOG_WEB 指定）");
        std::process::exit(1);
    }

    let db_path = format!("{}/lightblog.db", data_dir.trim_end_matches('/'));
    let store = match store::Store::open(&db_path) {
        Ok(s) => s,
        Err(e) => {
            eprintln!("数据库打开失败 {db_path}: {e}");
            std::process::exit(1);
        }
    };

    if let Err(e) = api::bootstrap_admin(&store) {
        eprintln!("初始化管理员失败: {e}");
        std::process::exit(1);
    }

    let state = AppState {
        store,
        throttle: Arc::new(auth::LoginThrottle::new()),
        trust_proxy,
    };

    let app = build_router(state, &web_dir);

    let listener = match tokio::net::TcpListener::bind(&addr).await {
        Ok(l) => l,
        Err(e) => {
            eprintln!("无法监听 {addr}: {e}");
            std::process::exit(1);
        }
    };
    tracing::info!("lightblog listening on http://{addr} (web: {web_dir}, data: {data_dir})");
    if let Err(e) = axum::serve(
        listener,
        app.into_make_service_with_connect_info::<SocketAddr>(),
    )
    .with_graceful_shutdown(shutdown_signal())
    .await
    {
        tracing::error!("server error: {e}");
    }
}

fn build_router(state: AppState, web_dir: &str) -> Router {
    let api = Router::new()
        .route("/health", get(api::health))
        .route("/setup", get(api::setup_status).post(api::setup_create))
        .route("/auth/login", post(api::login))
        .route("/auth/logout", post(api::logout))
        .route("/auth/me", get(api::me))
        .route("/auth/password", put(api::change_password))
        .route("/site", get(api::site_public))
        .route("/posts", get(api::posts_list))
        .route("/tags", get(api::tags_public))
        .route("/preview", post(api::preview_markdown))
        .route("/admin/preview", post(api::preview_markdown))
        .route("/posts/{slug}", get(api::post_detail))
        .route("/admin/overview", get(api::overview))
        .route("/admin/posts", get(api::admin_posts).post(api::admin_create))
        .route(
            "/admin/posts/{id}",
            get(api::admin_post).put(api::admin_update).delete(api::admin_delete),
        )
        .route("/admin/settings", get(api::admin_settings))
        .route("/admin/settings/{key}", put(api::admin_set_setting))
        .route("/admin/export", get(api::admin_export));

    Router::new()
        .nest("/api", api)
        .route("/admin", get(api::serve_admin))
        .route("/admin/", get(api::serve_admin))
        .fallback(api::serve_static)
        .layer(RequestBodyLimitLayer::new(http::MAX_BODY))
        .layer(TraceLayer::new_for_http())
        .with_state(api::WebState {
            app: state,
            web_dir: web_dir.to_string(),
        })
}

async fn shutdown_signal() {
    let ctrl_c = async {
        let _ = tokio::signal::ctrl_c().await;
    };
    #[cfg(unix)]
    let term = async {
        if let Ok(mut s) = tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate())
        {
            s.recv().await;
        } else {
            std::future::pending::<()>().await;
        }
    };
    #[cfg(not(unix))]
    let term = std::future::pending::<()>();

    tokio::select! {
        _ = ctrl_c => {},
        _ = term => {},
    }
    tracing::info!("shutting down");
}
