//! Only the bundled main controller can access the fixed private contacts database.
use sc_mfd_contacts::{Error, Request, Snapshot, Store, permits_surface};
use std::{
    path::PathBuf,
    sync::{
        Arc,
        atomic::{AtomicBool, Ordering},
    },
};
use tauri::{Manager, WebviewWindow};

pub struct Runtime {
    path: Option<PathBuf>,
    pending: Arc<AtomicBool>,
}

pub fn setup(app: &mut tauri::App) {
    // Resolve a non-roaming, app-owned location without creating/opening storage at startup.
    let path = app
        .path()
        .app_local_data_dir()
        .ok()
        .map(|root| root.join("contacts-v1.sqlite3"));
    app.manage(Runtime {
        path,
        pending: Arc::new(AtomicBool::new(false)),
    });
}

struct Pending(Arc<AtomicBool>);
impl Drop for Pending {
    fn drop(&mut self) {
        self.0.store(false, Ordering::Release);
    }
}

async fn run(
    app: tauri::AppHandle,
    window: WebviewWindow,
    request: Option<Request>,
) -> Result<Snapshot, &'static str> {
    // Scope is checked BEFORE looking up a path, claiming work or doing any disk I/O.
    let approved_url = window
        .url()
        .is_ok_and(|url| super::shell::allowed_navigation(&url));
    if !permits_surface(window.label(), approved_url) {
        return Err(Error::ForbiddenSurface.code());
    }
    if let Some(request) = &request {
        request.validate().map_err(Error::code)?;
    }
    let runtime = app
        .try_state::<Runtime>()
        .ok_or(Error::Unavailable.code())?;
    let path = runtime.path.clone().ok_or(Error::Unavailable.code())?;
    if runtime
        .pending
        .compare_exchange(false, true, Ordering::AcqRel, Ordering::Acquire)
        .is_err()
    {
        return Err(Error::Busy.code());
    }
    let pending = Pending(runtime.pending.clone());
    // At most one contacts operation is pending. Native focus/tray work does not wait on disk.
    // The guard lives inside the worker, including when the renderer drops its awaiter.
    tauri::async_runtime::spawn_blocking(move || {
        let _pending = pending;
        let store = Store::at(path);
        match request {
            Some(request) => store.mutate(&request),
            None => store.snapshot(),
        }
        .map_err(Error::code)
    })
    .await
    .map_err(|_| Error::Unavailable.code())?
}

#[tauri::command]
pub async fn contacts_snapshot(
    app: tauri::AppHandle,
    window: WebviewWindow,
) -> Result<Snapshot, &'static str> {
    run(app, window, None).await
}

#[tauri::command]
pub async fn contacts_mutate(
    app: tauri::AppHandle,
    window: WebviewWindow,
    request: Request,
) -> Result<Snapshot, &'static str> {
    run(app, window, Some(request)).await
}
