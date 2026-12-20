#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use sc_mfd_domain::{SCENARIOS, ScenarioFrame, frame};
use sc_mfd_policy::{Policy, Snapshot};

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
    tauri::Builder::default()
        .manage(Policy::default())
        .invoke_handler(tauri::generate_handler![
            sim_frame,
            sim_scenarios,
            policy_snapshot
        ])
        .run(tauri::generate_context!())
        .expect("Could not start SC MFD simulator window");
}
