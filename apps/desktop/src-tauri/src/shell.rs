//! Fixed original shell commands. Every native mutation is serialized by one bounded worker.
use sc_mfd_overlay::{Action, Request, Snapshot};
use tauri::{Manager, WebviewWindow};

pub fn setup(app: &mut tauri::App) -> Result<(), Box<dyn std::error::Error>> {
    // Build windows only in setup: pinned Tauri documents synchronous-command creation deadlocks.
    let main =
        tauri::WebviewWindowBuilder::new(app, "main", tauri::WebviewUrl::App("index.html".into()))
            .title("SC MFD — SYNTHETIC SIMULATOR")
            .inner_size(1100.0, 820.0)
            .min_inner_size(390.0, 600.0)
            .general_autofill_enabled(false)
            .on_navigation(allowed_navigation)
            .on_new_window(|_, _| tauri::webview::NewWindowResponse::Deny)
            .on_permission_request(|_, _| tauri::webview::PermissionResponse::Deny)
            .build()?;
    #[cfg(windows)]
    {
        // Closing the ordinary controller must quit even when overlay initialization fails.
        // Optional registration support must not prevent the ordinary simulator from opening.
        let _ = app
            .handle()
            .plugin(tauri_plugin_global_shortcut::Builder::new().build());
        let main_app = app.handle().clone();
        main.on_window_event(move |event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                main_app.exit(0);
            }
        });
    }
    #[cfg(windows)]
    if windows::setup(app, &main).is_err() {
        if let Some(overlay) = app.get_webview_window("overlay") {
            let _ = overlay.hide();
        }
        app.manage(windows::Runtime::unavailable());
    }
    #[cfg(not(windows))]
    let _ = main;
    Ok(())
}

pub(crate) fn allowed_navigation(url: &tauri::Url) -> bool {
    if !url.username().is_empty() || url.password().is_some() || url.query().is_some() {
        return false;
    }
    if !matches!(url.path(), "/" | "/index.html") {
        return false;
    }
    let bundled = url.port().is_none()
        && ((url.scheme() == "tauri" && url.host_str() == Some("localhost"))
            || (url.scheme() == "http" && url.host_str() == Some("tauri.localhost")));
    let dev = cfg!(debug_assertions)
        && url.scheme() == "http"
        && url.host_str() == Some("127.0.0.1")
        && url.port() == Some(5173);
    bundled || dev
}

#[tauri::command]
pub fn overlay_status(
    app: tauri::AppHandle,
    window: WebviewWindow,
) -> Result<Snapshot, &'static str> {
    if !matches!(window.label(), "main" | "overlay") {
        return Err("forbidden_surface");
    }
    #[cfg(windows)]
    {
        Ok(app
            .try_state::<windows::Runtime>()
            .ok_or("shell_unavailable")?
            .snapshot())
    }
    #[cfg(not(windows))]
    {
        let _ = app;
        let mut snapshot = sc_mfd_overlay::Shell::new(false).snapshot(0);
        snapshot.available = false;
        Ok(snapshot)
    }
}

#[tauri::command]
pub async fn overlay_action(
    app: tauri::AppHandle,
    window: WebviewWindow,
    request: Request,
) -> Result<Snapshot, &'static str> {
    #[cfg(windows)]
    {
        let runtime = app
            .try_state::<windows::Runtime>()
            .ok_or("shell_unavailable")?;
        let received = runtime.request(request.action, window.label())?;
        tauri::async_runtime::spawn_blocking(move || {
            received.recv_timeout(std::time::Duration::from_secs(3))
        })
        .await
        .map_err(|_| "shell_worker_failed")?
        .map_err(|_| "shell_reply_timeout")?
    }
    #[cfg(not(windows))]
    {
        let _ = (app, window, request);
        Err("windows_shell_unavailable")
    }
}

pub fn shutdown(app: &tauri::AppHandle) {
    #[cfg(windows)]
    if let Some(runtime) = app.try_state::<windows::Runtime>() {
        runtime.stop();
    }
    #[cfg(not(windows))]
    let _ = app;
}

#[cfg(windows)]
mod windows {
    use super::*;
    use sc_mfd_overlay::{
        Driver, Effect, Fault, Mode, Rect, Shell, command_is_current, contained, fit, fit_client,
    };
    use std::{
        sync::{
            Arc, Mutex,
            atomic::{AtomicBool, AtomicU64, Ordering},
            mpsc::{self, Receiver, SyncSender},
        },
        thread,
        time::{Duration, Instant},
    };
    use tauri::{
        PhysicalPosition, PhysicalSize, WindowEvent,
        image::Image,
        menu::{Menu, MenuItem},
        tray::TrayIconBuilder,
    };
    use tauri_plugin_global_shortcut::ShortcutState;

    const KEY: &str = "Ctrl+Shift+F11";
    type Reply = SyncSender<Result<Snapshot, &'static str>>;
    enum Message {
        User {
            action: Action,
            source: String,
            queued: Instant,
            epoch: u64,
            reply: Reply,
        },
        Native {
            action: Action,
            queued: Instant,
            epoch: u64,
        },
    }
    pub struct Runtime {
        sender: SyncSender<Message>,
        latest: Arc<Mutex<Snapshot>>,
        stopped: Arc<AtomicBool>,
        priority: Arc<Priority>,
    }
    #[derive(Default)]
    struct Priority {
        emergency: Mutex<Option<Emergency>>,
        epoch: AtomicU64,
        blur: AtomicBool,
    }
    struct Emergency {
        action: Action,
        reply: Option<Reply>,
    }
    impl Runtime {
        pub fn unavailable() -> Self {
            let (sender, _) = mpsc::sync_channel(1);
            let mut snapshot = Shell::new(false).snapshot(0);
            snapshot.available = false;
            snapshot.error = Some(Fault::NativeTransitionFailed);
            Self {
                sender,
                latest: Arc::new(Mutex::new(snapshot)),
                stopped: Arc::new(AtomicBool::new(true)),
                priority: Arc::new(Priority::default()),
            }
        }
        pub fn snapshot(&self) -> Snapshot {
            self.latest.lock().expect("shell snapshot").clone()
        }
        pub fn request(
            &self,
            action: Action,
            source: &str,
        ) -> Result<Receiver<Result<Snapshot, &'static str>>, &'static str> {
            if !matches!(source, "main" | "overlay") {
                return Err("forbidden_surface");
            }
            if self.stopped.load(Ordering::Acquire) {
                return Err("shell_stopping");
            }
            let (reply, received) = mpsc::sync_channel(1);
            // Emergency operations cannot be dropped because normal IPC filled the queue.
            if source == "main" && self.emergency(action, Some(reply.clone())) {
                return Ok(received);
            }
            self.sender
                .try_send(Message::User {
                    action,
                    source: source.into(),
                    queued: Instant::now(),
                    epoch: self.priority.epoch.load(Ordering::Acquire),
                    reply,
                })
                .map_err(|_| "shell_busy")?;
            Ok(received)
        }
        pub fn stop(&self) {
            self.stopped.store(true, Ordering::Release);
        }
        fn emergency(&self, action: Action, reply: Option<Reply>) -> bool {
            if !matches!(action, Action::HideAll | Action::RestoreController) {
                return false;
            }
            let mut pending = self.priority.emergency.lock().expect("emergency latch");
            self.priority.epoch.fetch_add(1, Ordering::AcqRel);
            // Latest emergency wins; superseded callers receive a disconnected acknowledgement.
            *pending = Some(Emergency { action, reply });
            true
        }
    }
    fn queue(app: &tauri::AppHandle, action: Action) {
        if let Some(runtime) = app.try_state::<Runtime>() {
            if !runtime.emergency(action, None) {
                let _ = runtime.sender.try_send(Message::Native {
                    action,
                    queued: Instant::now(),
                    epoch: runtime.priority.epoch.load(Ordering::Acquire),
                });
            }
        }
    }
    pub fn setup(
        app: &mut tauri::App,
        _main: &WebviewWindow,
    ) -> Result<(), Box<dyn std::error::Error>> {
        let overlay = tauri::WebviewWindowBuilder::new(
            app,
            "overlay",
            tauri::WebviewUrl::App("index.html#overlay".into()),
        )
        .title("SC MFD — SIM overlay experiment")
        .inner_size(460.0, 320.0)
        .resizable(false)
        .decorations(false)
        .transparent(true)
        .shadow(false)
        .always_on_top(true)
        .skip_taskbar(true)
        .visible(false)
        .focused(false)
        .focusable(false)
        .general_autofill_enabled(false)
        .on_navigation(allowed_navigation)
        .on_new_window(|_, _| tauri::webview::NewWindowResponse::Deny)
        .on_permission_request(|_, _| tauri::webview::PermissionResponse::Deny)
        .build()?;
        overlay.set_ignore_cursor_events(true)?;
        let overlay_app = app.handle().clone();
        overlay.on_window_event(move |event| match event {
            WindowEvent::Focused(false) => {
                if let Some(runtime) = overlay_app.try_state::<Runtime>() {
                    runtime.priority.blur.store(true, Ordering::Release);
                }
            }
            WindowEvent::CloseRequested { api, .. } => {
                api.prevent_close();
                queue(&overlay_app, Action::EndInteraction);
            }
            _ => {}
        });
        let tray = create_tray(app).is_ok();
        let shell = Shell::new(tray);
        let latest = Arc::new(Mutex::new(shell.snapshot(0)));
        let stopped = Arc::new(AtomicBool::new(false));
        let (sender, received) = mpsc::sync_channel(16);
        let priority = Arc::new(Priority::default());
        let handle = app.handle().clone();
        let (worker_latest, worker_stop, worker_priority) =
            (latest.clone(), stopped.clone(), priority.clone());
        thread::Builder::new()
            .name("sc-mfd-shell".into())
            .spawn(move || {
                worker(
                    handle,
                    shell,
                    received,
                    worker_latest,
                    worker_stop,
                    worker_priority,
                )
            })?;
        app.manage(Runtime {
            sender,
            latest,
            stopped,
            priority,
        });
        Ok(())
    }
    fn create_tray(app: &tauri::App) -> tauri::Result<()> {
        let items = [
            ("restore", "Restore controller"),
            ("passive", "Show passive SIM overlay"),
            ("interact", "Interact for 30 seconds"),
            ("text", "Enter text for 30 seconds"),
            ("hide", "Hide all"),
            ("quit", "Quit SC MFD"),
        ]
        .map(|(id, label)| MenuItem::with_id(app, id, label, true, None::<&str>))
        .into_iter()
        .collect::<tauri::Result<Vec<_>>>()?;
        let refs = items
            .iter()
            .map(|item| item as &dyn tauri::menu::IsMenuItem<_>)
            .collect::<Vec<_>>();
        let menu = Menu::with_items(app, &refs)?;
        // Original simple three-bar RGBA icon, no game or third-party artwork.
        let mut rgba = Vec::with_capacity(32 * 32 * 4);
        for y in 0..32 {
            for x in 0..32 {
                rgba.extend(
                    if (7..25).contains(&x)
                        && ((8..11).contains(&y) || (15..18).contains(&y) || (22..25).contains(&y))
                    {
                        [148, 231, 245, 255]
                    } else {
                        [8, 14, 22, 255]
                    },
                );
            }
        }
        TrayIconBuilder::with_id("sc-mfd-recovery")
            .icon(Image::new_owned(rgba, 32, 32))
            .tooltip("SC MFD synthetic shell experiment")
            .menu(&menu)
            .on_menu_event(|app, event| {
                let action = match event.id.as_ref() {
                    "restore" => Action::RestoreController,
                    "passive" => Action::ShowPassive,
                    "interact" => Action::Interact,
                    "text" => Action::EnterText,
                    "hide" => Action::HideAll,
                    "quit" => {
                        app.exit(0);
                        return;
                    }
                    _ => return,
                };
                queue(app, action);
            })
            .build(app)?;
        Ok(())
    }
    struct Native {
        app: tauri::AppHandle,
    }
    impl Native {
        fn window(&self, label: &str) -> Result<WebviewWindow, Fault> {
            self.app
                .get_webview_window(label)
                .ok_or(Fault::NativeTransitionFailed)
        }
        fn place(&self, label: &str, force: bool) -> Result<(), Fault> {
            let window = self.window(label)?;
            if !force
                && (!window
                    .is_visible()
                    .map_err(|_| Fault::NativeTransitionFailed)?
                    || window
                        .is_minimized()
                        .map_err(|_| Fault::NativeTransitionFailed)?)
            {
                return Ok(());
            }
            let monitors = window
                .available_monitors()
                .map_err(|_| Fault::NativeTransitionFailed)?;
            let areas = monitors
                .iter()
                .map(|m| {
                    let a = m.work_area();
                    Rect {
                        x: a.position.x,
                        y: a.position.y,
                        width: a.size.width,
                        height: a.size.height,
                    }
                })
                .collect::<Vec<_>>();
            let position = window
                .outer_position()
                .map_err(|_| Fault::NativeTransitionFailed)?;
            let size = window
                .outer_size()
                .map_err(|_| Fault::NativeTransitionFailed)?;
            let current = Rect {
                x: position.x,
                y: position.y,
                width: size.width,
                height: size.height,
            };
            if !force && contained(current, &areas) {
                return Ok(());
            }
            let monitor = window
                .primary_monitor()
                .map_err(|_| Fault::NativeTransitionFailed)?
                .or_else(|| monitors.first().cloned())
                .ok_or(Fault::NativeTransitionFailed)?;
            let work = monitor.work_area();
            let scale = monitor.scale_factor();
            if !scale.is_finite() || !(0.5..=8.0).contains(&scale) {
                return Err(Fault::NativeTransitionFailed);
            }
            let logical = if label == "overlay" {
                (460.0, 320.0)
            } else {
                (1100.0, 820.0)
            };
            let area = Rect {
                x: work.position.x,
                y: work.position.y,
                width: work.size.width,
                height: work.size.height,
            };
            if area.width == 0 || area.height == 0 {
                return Err(Fault::NativeTransitionFailed);
            }
            // Move to the target monitor before measuring its physical frame/DPI insets.
            window
                .set_position(PhysicalPosition::new(area.x, area.y))
                .map_err(|_| Fault::NativeTransitionFailed)?;
            let outer = window
                .outer_size()
                .map_err(|_| Fault::NativeTransitionFailed)?;
            let inner = window
                .inner_size()
                .map_err(|_| Fault::NativeTransitionFailed)?;
            let frame = (
                outer.width.saturating_sub(inner.width),
                outer.height.saturating_sub(inner.height),
            );
            let (_, client) = fit_client(
                area,
                (
                    (logical.0 * scale).round() as u32,
                    (logical.1 * scale).round() as u32,
                ),
                frame,
            );
            // Recovery may need a smaller viewport than the normal preferred minimum.
            if label == "main" {
                window
                    .set_min_size(Some(PhysicalSize::new(
                        ((390.0 * scale).round() as u32).min(client.0),
                        ((600.0 * scale).round() as u32).min(client.1),
                    )))
                    .map_err(|_| Fault::NativeTransitionFailed)?;
            }
            window
                .set_size(PhysicalSize::new(client.0, client.1))
                .map_err(|_| Fault::NativeTransitionFailed)?;
            let actual = window
                .outer_size()
                .map_err(|_| Fault::NativeTransitionFailed)?;
            if actual.width > area.width || actual.height > area.height {
                return Err(Fault::NativeTransitionFailed);
            }
            let fitted = fit(area, (actual.width, actual.height), 24);
            window
                .set_position(PhysicalPosition::new(fitted.x, fitted.y))
                .map_err(|_| Fault::NativeTransitionFailed)?;
            let position = window
                .outer_position()
                .map_err(|_| Fault::NativeTransitionFailed)?;
            if !contained(
                Rect {
                    x: position.x,
                    y: position.y,
                    width: actual.width,
                    height: actual.height,
                },
                &[area],
            ) {
                return Err(Fault::NativeTransitionFailed);
            }
            Ok(())
        }
    }
    impl Driver for Native {
        fn apply(&mut self, effect: Effect) -> Result<(), Fault> {
            let result = match effect {
                Effect::HideOverlay => self.window("overlay")?.hide(),
                Effect::IgnoreCursor(value) => {
                    self.window("overlay")?.set_ignore_cursor_events(value)
                }
                Effect::Focusable(value) => self.window("overlay")?.set_focusable(value),
                Effect::PlaceOverlay => return self.place("overlay", true),
                Effect::ShowOverlay => self.window("overlay")?.show(),
                Effect::FocusOverlay => self.window("overlay")?.set_focus(),
                Effect::HideController => self.window("main")?.hide(),
                Effect::RestoreController => {
                    let window = self.window("main")?;
                    window
                        .set_focusable(true)
                        .and_then(|()| window.unminimize())
                        .map_err(|_| Fault::NativeTransitionFailed)?;
                    self.place("main", true)?;
                    window.show().and_then(|()| window.set_focus())
                }
                Effect::ShowController => {
                    let window = self.window("main")?;
                    if window
                        .is_minimized()
                        .map_err(|_| Fault::NativeTransitionFailed)?
                    {
                        return Ok(());
                    }
                    self.place("main", true)?;
                    window
                        .set_focusable(false)
                        .map_err(|_| Fault::NativeTransitionFailed)?;
                    // Failure recovery never requests keyboard focus or unminimizes another app.
                    let shown = window.show();
                    let focusable = window.set_focusable(true);
                    shown.and(focusable)
                }
                Effect::DragOverlay => self.window("overlay")?.start_dragging(),
                Effect::Shortcut(true) => {
                    let shortcuts = self
                        .app
                        .try_state::<tauri_plugin_global_shortcut::GlobalShortcut<tauri::Wry>>()
                        .ok_or(Fault::ShortcutUnavailable)?;
                    if shortcuts.is_registered(KEY) {
                        return Ok(());
                    }
                    return shortcuts
                        .on_shortcut(KEY, |app, _, event| {
                            if event.state == ShortcutState::Pressed {
                                queue(app, Action::RestoreController);
                            }
                        })
                        .map_err(|_| Fault::ShortcutUnavailable);
                }
                Effect::Shortcut(false) => {
                    let shortcuts = self
                        .app
                        .try_state::<tauri_plugin_global_shortcut::GlobalShortcut<tauri::Wry>>()
                        .ok_or(Fault::ShortcutUnavailable)?;
                    if !shortcuts.is_registered(KEY) {
                        return Ok(());
                    }
                    return shortcuts
                        .unregister(KEY)
                        .map_err(|_| Fault::ShortcutUnavailable);
                }
            };
            result.map_err(|_| Fault::NativeTransitionFailed)
        }
    }
    fn worker(
        app: tauri::AppHandle,
        mut shell: Shell,
        received: Receiver<Message>,
        latest: Arc<Mutex<Snapshot>>,
        stopped: Arc<AtomicBool>,
        priority: Arc<Priority>,
    ) {
        let start = Instant::now();
        let mut geometry = Instant::now();
        let mut native = Native { app };
        let now = || start.elapsed().as_millis().min(u128::from(u64::MAX)) as u64;
        while !stopped.load(Ordering::Acquire) {
            emergency(&mut shell, &mut native, &priority, now());
            if shell.expired(now()) {
                shell.transition(&mut native, Action::EndInteraction, now());
            }
            let message = received.recv_timeout(Duration::from_millis(200));
            if stopped.load(Ordering::Acquire) {
                break;
            }
            if shell.expired(now()) {
                shell.transition(&mut native, Action::EndInteraction, now());
            }
            match message {
                Ok(Message::User {
                    action,
                    source,
                    queued,
                    epoch,
                    reply,
                }) => {
                    let result = if !command_is_current(
                        queued.elapsed().as_millis(),
                        epoch,
                        priority.epoch.load(Ordering::Acquire),
                    ) {
                        Err("stale_shell_request")
                    } else if !shell.permits(&source, action) {
                        Err("forbidden_surface")
                    } else {
                        shell.transition(&mut native, action, now());
                        Ok(shell.snapshot(now()))
                    };
                    let _ = reply.try_send(result);
                }
                Ok(Message::Native {
                    action,
                    queued,
                    epoch,
                }) if command_is_current(
                    queued.elapsed().as_millis(),
                    epoch,
                    priority.epoch.load(Ordering::Acquire),
                ) =>
                {
                    shell.transition(&mut native, action, now())
                }
                Err(mpsc::RecvTimeoutError::Disconnected) => break,
                _ => {}
            }
            emergency(&mut shell, &mut native, &priority, now());
            if priority.blur.swap(false, Ordering::AcqRel)
                && shell.snapshot(now()).mode == Mode::Text
            {
                // A queued blur from hiding the previous mode must not close a newly focused one.
                match native
                    .window("overlay")
                    .and_then(|w| w.is_focused().map_err(|_| Fault::NativeTransitionFailed))
                {
                    Ok(false) => shell.transition(&mut native, Action::EndInteraction, now()),
                    Err(_) => shell.native_fault(&mut native),
                    _ => {}
                }
            }
            if shell.expired(now()) {
                shell.transition(&mut native, Action::EndInteraction, now());
            }
            if geometry.elapsed() >= Duration::from_secs(2) {
                // Polling avoids move/DPI feedback events flooding the bounded action queue.
                if native
                    .place("main", false)
                    .and_then(|()| native.place("overlay", false))
                    .is_err()
                {
                    shell.native_fault(&mut native);
                }
                geometry = Instant::now();
            }
            *latest.lock().expect("shell snapshot") = shell.snapshot(now());
        }
        // OS releases the registration when the process exits. Do not dispatch-and-wait after
        // the UI loop stops; disabling in normal operation unregisters through the plugin.
    }
    fn emergency(shell: &mut Shell, native: &mut Native, priority: &Priority, now: u64) {
        let pending = priority.emergency.lock().expect("emergency latch").take();
        if let Some(pending) = pending {
            shell.transition(native, pending.action, now);
            if let Some(reply) = pending.reply {
                let _ = reply.try_send(Ok(shell.snapshot(now)));
            }
        }
    }
}
