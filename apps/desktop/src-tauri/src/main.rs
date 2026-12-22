#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use sc_mfd_domain::{SCENARIOS, ScenarioFrame, frame};
use sc_mfd_policy::{Policy, Snapshot};
mod contacts;
mod shell;

#[tauri::command]
fn sim_frame(
    scenario: &str,
    index: usize,
    policy: tauri::State<'_, Policy>,
) -> Result<ScenarioFrame, &'static str> {
    let value = frame(scenario, index)?;
    policy
        .check_simulator_frame(&value)
        .map_err(|_| "non_synthetic_source")?;
    Ok(value)
}

#[tauri::command]
fn policy_snapshot(policy: tauri::State<'_, Policy>) -> Snapshot {
    policy.snapshot()
}

#[tauri::command]
fn sim_scenarios() -> Vec<&'static str> {
    SCENARIOS.to_vec()
}

fn main() {
    let builder = tauri::Builder::default()
        .manage(Policy::default())
        .setup(|app| {
            shell::setup(app)?;
            contacts::setup(app);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            sim_frame,
            sim_scenarios,
            policy_snapshot,
            shell::overlay_status,
            shell::overlay_action,
            contacts::contacts_snapshot,
            contacts::contacts_mutate
        ]);
    builder
        .build(tauri::generate_context!())
        .expect("Could not start SC MFD simulator window")
        .run(|app, event| {
            if matches!(
                event,
                tauri::RunEvent::ExitRequested { .. } | tauri::RunEvent::Exit
            ) {
                shell::shutdown(app);
            }
        });
}
