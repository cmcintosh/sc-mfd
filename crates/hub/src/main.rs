//! Read-only original simulator host. No game adapter or action dispatcher exists in this binary.
use http_body_util::Full;
use hyper::{
    Method, Request, Response,
    body::{Bytes, Incoming},
    server::conn::http1,
    service::service_fn,
};
use hyper_util::rt::{TokioIo, TokioTimer};
use sc_mfd_domain::{SCENARIOS, frame};
use sc_mfd_policy::Policy;
use std::{
    collections::BTreeMap,
    convert::Infallible,
    env, fs,
    io::{self, Read},
    net::SocketAddr,
    path::{Component, Path, PathBuf},
    sync::Arc,
    time::Duration,
};
use tokio::{net::TcpListener, sync::Semaphore, time::timeout};

const MAX_CONNECTIONS: usize = 32;
const HEADER_TIMEOUT: Duration = Duration::from_secs(2);
const CONNECTION_LIFETIME: Duration = Duration::from_secs(30);
const DRAIN_TIMEOUT: Duration = Duration::from_secs(1);
const MAX_ASSET_BYTES: usize = 4 * 1024 * 1024;
const MAX_TOTAL_ASSET_BYTES: usize = 16 * 1024 * 1024;
const MAX_ASSET_ENTRIES: usize = 128;

type Reply = Response<Full<Bytes>>;
struct Asset {
    content_type: &'static str,
    body: Bytes,
}
struct Assets(BTreeMap<String, Asset>);
impl Assets {
    /// Read only regular build files before accepting clients. No disk IO in request handlers.
    fn load(root: &Path) -> io::Result<Self> {
        fn visit(
            root: &Path,
            directory: &Path,
            assets: &mut BTreeMap<String, Asset>,
            entries: &mut usize,
            total: &mut usize,
        ) -> io::Result<()> {
            for entry in fs::read_dir(directory)? {
                let entry = entry?;
                *entries += 1;
                if *entries > MAX_ASSET_ENTRIES {
                    return Err(io::Error::other("asset entry limit exceeded"));
                }
                let kind = entry.file_type()?;
                let path = entry.path();
                // Never follow a build-tree symlink to another directory or file.
                if kind.is_dir() {
                    visit(root, &path, assets, entries, total)?;
                } else if kind.is_file() {
                    let content_type = match path.extension().and_then(|v| v.to_str()) {
                        Some("html") => "text/html; charset=utf-8",
                        Some("js") | Some("mjs") => "text/javascript; charset=utf-8",
                        Some("css") => "text/css; charset=utf-8",
                        Some("svg") => "image/svg+xml",
                        _ => continue,
                    };
                    let mut body = Vec::new();
                    fs::File::open(&path)?
                        .take((MAX_ASSET_BYTES + 1) as u64)
                        .read_to_end(&mut body)?;
                    *total += body.len();
                    if body.len() > MAX_ASSET_BYTES || *total > MAX_TOTAL_ASSET_BYTES {
                        return Err(io::Error::other("asset byte limit exceeded"));
                    }
                    let relative = path.strip_prefix(root).expect("build descendant");
                    let key = relative
                        .components()
                        .map(|v| v.as_os_str().to_str())
                        .collect::<Option<Vec<_>>>()
                        .ok_or_else(|| io::Error::other("asset name must be UTF-8"))?
                        .join("/");
                    assets.insert(
                        key,
                        Asset {
                            content_type,
                            body: Bytes::from(body),
                        },
                    );
                }
            }
            Ok(())
        }
        let mut assets = BTreeMap::new();
        visit(root, root, &mut assets, &mut 0, &mut 0)?;
        if !assets.contains_key("index.html") {
            return Err(io::Error::other("Build the UI first: npm run build"));
        }
        Ok(Self(assets))
    }
}

fn send(status: u16, content_type: &'static str, body: impl Into<Bytes>) -> Reply {
    let headers = [
        ("Content-Type", content_type),
        ("Cache-Control", "no-store"),
        ("X-Content-Type-Options", "nosniff"),
        ("Referrer-Policy", "no-referrer"),
        (
            "Permissions-Policy",
            "microphone=(), camera=(), geolocation=(), display-capture=()",
        ),
        (
            "Content-Security-Policy",
            "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
        ),
    ];
    let mut response = Response::builder().status(status);
    for (name, value) in headers {
        response = response.header(name, value);
    }
    if status >= 400 {
        // Refusals must not wait for an attacker-controlled request body or reuse its framing.
        response = response.header("Connection", "close");
    }
    response
        .body(Full::new(body.into()))
        .expect("constant response headers")
}

fn json(status: u16, value: serde_json::Value) -> Reply {
    send(
        status,
        "application/json",
        serde_json::to_vec(&value).expect("JSON response"),
    )
}
fn header_values<'a>(request: &'a Request<Incoming>, name: &str) -> Option<Vec<&'a str>> {
    request
        .headers()
        .get_all(name)
        .iter()
        .map(|v| v.to_str().ok())
        .collect()
}

fn handle(
    request: Request<Incoming>,
    remote: SocketAddr,
    port: u16,
    assets: &Assets,
    policy: &Policy,
) -> Reply {
    let hosts = [format!("127.0.0.1:{port}"), format!("localhost:{port}")];
    let valid_host = header_values(&request, "host")
        .is_some_and(|values| values.len() == 1 && hosts.iter().any(|h| h == values[0]));
    let valid_origin = header_values(&request, "origin").is_some_and(|values| {
        values.is_empty()
            || (values.len() == 1 && hosts.iter().any(|h| format!("http://{h}") == values[0]))
    });
    if !remote.ip().is_loopback() || !valid_host || !valid_origin {
        return json(403, serde_json::json!({"error":"local_origin_required"}));
    }
    // This listener never acts as a forward proxy, even with a forged local Host header.
    if request.uri().scheme().is_some() || request.uri().authority().is_some() {
        return json(404, serde_json::json!({"error":"not_found"}));
    }
    let path = request.uri().path();
    if path.starts_with("/sim/v1/network/") {
        return json(
            403,
            serde_json::json!({"error": policy.reject_unavailable()}),
        );
    }
    if path == "/v1/actions" || path == "/sim/v1/actions" {
        return json(
            403,
            serde_json::json!({"error":"simulator_cannot_dispatch"}),
        );
    }
    if request.method() != Method::GET {
        return json(405, serde_json::json!({"error":"read_only_simulator"}));
    }
    let has_body = request.headers().contains_key("transfer-encoding")
        || request
            .headers()
            .get("content-length")
            .is_some_and(|v| v.to_str().ok().and_then(|v| v.parse::<u64>().ok()) != Some(0));
    if has_body {
        return json(400, serde_json::json!({"error":"body_not_allowed"}));
    }
    match path {
        "/sim/v1/scenarios" => return json(200, serde_json::json!(SCENARIOS)),
        "/sim/v1/network" => {
            return json(
                200,
                serde_json::to_value(policy.snapshot()).expect("snapshot"),
            );
        }
        "/sim/v1/capabilities" => {
            return json(
                200,
                serde_json::json!({"protocolVersion":1,"mode":"simulator","realGame":false,"actions":[]}),
            );
        }
        _ => {}
    }
    if let Some(rest) = path.strip_prefix("/sim/v1/frame/") {
        let segments: Vec<&str> = rest.split('/').collect();
        let result = if segments.len() == 2 {
            segments[1]
                .parse::<usize>()
                .map_err(|_| "unknown_frame")
                .and_then(|index| frame(segments[0], index))
        } else {
            Err("invalid_path")
        };
        return match result {
            Ok(value) if policy.check_simulator_frame(&value).is_ok() => {
                json(200, serde_json::to_value(value).expect("frame serializes"))
            }
            Ok(_) => json(403, serde_json::json!({"error":"non_synthetic_source"})),
            Err(reason) => json(404, serde_json::json!({"error":reason})),
        };
    }
    let relative = if path == "/" {
        "index.html"
    } else {
        path.strip_prefix('/').unwrap_or("")
    };
    if relative.is_empty()
        || relative.contains('%')
        || !Path::new(relative)
            .components()
            .all(|p| matches!(p, Component::Normal(_)))
    {
        return json(404, serde_json::json!({"error":"not_found"}));
    }
    match assets.0.get(relative) {
        Some(asset) => send(200, asset.content_type, asset.body.clone()),
        None => json(404, serde_json::json!({"error":"not_found"})),
    }
}

fn main() -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
    let mut port: u16 = 47831;
    let mut assets = PathBuf::from("apps/web/dist");
    let mut args = env::args().skip(1);
    while let Some(arg) = args.next() {
        match arg.as_str() {
            "--port" => port = args.next().ok_or("missing_port")?.parse()?,
            "--assets" => assets = PathBuf::from(args.next().ok_or("missing_assets")?),
            _ => return Err(format!("unknown option: {arg}").into()),
        }
    }
    let assets =
        Arc::new(Assets::load(&assets.canonicalize().map_err(|_| {
            io::Error::other("Build the UI first: npm run build")
        })?)?);
    let runtime = tokio::runtime::Builder::new_current_thread()
        .enable_io()
        .enable_time()
        .build()?;
    runtime.block_on(async move {
        let listener = TcpListener::bind(SocketAddr::from(([127, 0, 0, 1], port))).await?;
        let port = listener.local_addr()?.port();
        println!("SIMULATOR http://127.0.0.1:{port} — synthetic data only; no game access");
        let capacity = Arc::new(Semaphore::new(MAX_CONNECTIONS));
        let policy = Policy::default();
        loop {
            let (stream, remote) = listener.accept().await?;
            let Ok(permit) = capacity.clone().try_acquire_owned() else {
                drop(stream); // No application-level waiting queue or unbounded connection tasks.
                continue;
            };
            let assets = assets.clone();
            let policy = policy.clone();
            tokio::spawn(async move {
                let _permit = permit;
                let service = service_fn(move |request| {
                    let response = handle(request, remote, port, &assets, &policy);
                    async move { Ok::<_, Infallible>(response) }
                });
                let mut builder = http1::Builder::new();
                builder
                    .timer(TokioTimer::new())
                    .header_read_timeout(HEADER_TIMEOUT)
                    .max_headers(64)
                    .max_header_size(16 * 1024)
                    .max_buf_size(16 * 1024)
                    .ignore_invalid_headers(false)
                    .allow_multiple_spaces_in_request_line_delimiters(false);
                let mut connection =
                    Box::pin(builder.serve_connection(TokioIo::new(stream), service));
                if timeout(CONNECTION_LIFETIME, connection.as_mut())
                    .await
                    .is_err()
                {
                    connection.as_mut().graceful_shutdown();
                    let _ = timeout(DRAIN_TIMEOUT, connection.as_mut()).await;
                }
            });
        }
        #[allow(unreachable_code)]
        Ok::<(), Box<dyn std::error::Error + Send + Sync>>(())
    })
}
