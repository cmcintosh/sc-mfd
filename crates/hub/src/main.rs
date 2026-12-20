//! Read-only original simulator host. No game adapter or action dispatcher exists in this binary.
use sc_mfd_domain::{SCENARIOS, frame};
use sc_mfd_policy::Policy;
use std::{
    env, fs, io,
    net::SocketAddr,
    path::{Component, Path, PathBuf},
};
use tiny_http::{Header, Method, Request, Response, Server, StatusCode};

fn send(request: Request, status: u16, content_type: &str, body: Vec<u8>) {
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
    let mut response = Response::from_data(body).with_status_code(StatusCode(status));
    for (name, value) in headers {
        response.add_header(Header::from_bytes(name, value).expect("constant header"));
    }
    let _ = request.respond(response);
}

fn json(request: Request, status: u16, value: serde_json::Value) {
    send(
        request,
        status,
        "application/json",
        serde_json::to_vec(&value).expect("JSON response"),
    );
}

fn header_values<'a>(request: &'a Request, name: &str) -> Vec<&'a str> {
    request
        .headers()
        .iter()
        .filter(|h| h.field.to_string().eq_ignore_ascii_case(name))
        .map(|h| h.value.as_str())
        .collect()
}

fn handle(request: Request, port: u16, assets: &Path, policy: &Policy) {
    let hosts = [format!("127.0.0.1:{port}"), format!("localhost:{port}")];
    let incoming_host = header_values(&request, "host");
    let incoming_origin = header_values(&request, "origin");
    let valid_host = incoming_host.len() == 1 && hosts.iter().any(|h| h == incoming_host[0]);
    let valid_origin = incoming_origin.is_empty()
        || (incoming_origin.len() == 1
            && hosts
                .iter()
                .any(|h| format!("http://{h}") == incoming_origin[0]));
    if !request
        .remote_addr()
        .is_some_and(|addr| addr.ip().is_loopback())
        || !valid_host
        || !valid_origin
    {
        return json(
            request,
            403,
            serde_json::json!({"error":"local_origin_required"}),
        );
    }
    let path = request.url().split('?').next().unwrap_or("").to_string();
    // No grant/transport mutation is reachable from the browser, even on loopback.
    if path.starts_with("/sim/v1/network/") {
        let reason = policy.reject_unavailable();
        return json(request, 403, serde_json::json!({"error": reason}));
    }
    if path == "/v1/actions" || path == "/sim/v1/actions" {
        return json(
            request,
            403,
            serde_json::json!({"error":"simulator_cannot_dispatch"}),
        );
    }
    if request.method() != &Method::Get {
        return json(
            request,
            405,
            serde_json::json!({"error":"read_only_simulator"}),
        );
    }
    if request.body_length().is_some_and(|len| len > 0)
        || !header_values(&request, "transfer-encoding").is_empty()
    {
        return json(
            request,
            400,
            serde_json::json!({"error":"body_not_allowed"}),
        );
    }
    match path.as_str() {
        "/sim/v1/scenarios" => return json(request, 200, serde_json::json!(SCENARIOS)),
        "/sim/v1/network" => {
            return json(
                request,
                200,
                serde_json::to_value(policy.snapshot()).expect("snapshot"),
            );
        }
        "/sim/v1/capabilities" => {
            return json(
                request,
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
            Ok(value) if policy.check_simulator_frame(&value).is_ok() => json(
                request,
                200,
                serde_json::to_value(value).expect("frame serializes"),
            ),
            Ok(_) => json(
                request,
                403,
                serde_json::json!({"error":"non_synthetic_source"}),
            ),
            Err(reason) => json(request, 404, serde_json::json!({"error":reason})),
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
        return json(request, 404, serde_json::json!({"error":"not_found"}));
    }
    let Ok(file) = assets.join(relative).canonicalize() else {
        return json(request, 404, serde_json::json!({"error":"not_found"}));
    };
    if !file.starts_with(assets) || !file.is_file() {
        return json(request, 404, serde_json::json!({"error":"not_found"}));
    }
    let content_type = match file.extension().and_then(|v| v.to_str()) {
        Some("html") => "text/html; charset=utf-8",
        Some("js") | Some("mjs") => "text/javascript; charset=utf-8",
        Some("css") => "text/css; charset=utf-8",
        Some("svg") => "image/svg+xml",
        _ => return json(request, 404, serde_json::json!({"error":"not_found"})),
    };
    match fs::read(file) {
        Ok(body) => send(request, 200, content_type, body),
        Err(_) => json(
            request,
            500,
            serde_json::json!({"error":"asset_unavailable"}),
        ),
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
    let assets = assets.canonicalize().map_err(|_| {
        io::Error::new(io::ErrorKind::NotFound, "Build the UI first: npm run build")
    })?;
    if !assets.is_dir() {
        return Err("assets must be a directory".into());
    }
    let server = Server::http(SocketAddr::from(([127, 0, 0, 1], port)))?;
    let port = server
        .server_addr()
        .to_ip()
        .ok_or("expected_tcp_listener")?
        .port();
    println!("SIMULATOR http://127.0.0.1:{port} — synthetic data only; no game access");
    let policy = Policy::default();
    for request in server.incoming_requests() {
        handle(request, port, &assets, &policy);
    }
    Ok(())
}
