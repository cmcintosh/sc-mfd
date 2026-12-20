#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use sc_mfd_domain::{SCENARIOS, ScenarioFrame, frame};

#[tauri::command]
fn sim_frame(scenario: &str, index: usize) -> Result<ScenarioFrame, &'static str> {
    frame(scenario, index)
}

#[tauri::command]
fn sim_scenarios() -> Vec<&'static str> {
    SCENARIOS.to_vec()
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![sim_frame, sim_scenarios])
        .run(tauri::generate_context!())
        .expect("Could not start SC MFD simulator window");
}
