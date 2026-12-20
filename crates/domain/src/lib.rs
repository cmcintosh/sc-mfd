//! Original synthetic-only domain. No game client, secret or action dispatcher is linked here.
use serde::{Deserialize, Serialize};

pub const SCENARIOS: [&str; 9] = [
    "menu",
    "on-foot",
    "eva",
    "flight",
    "mining",
    "quantum",
    "death",
    "stale",
    "reconnect",
];

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Reading<T> {
    pub value: Option<T>,
    pub unit: Option<String>,
    pub quality: String,
    pub origin: String,
    pub sensitivity: String,
    pub observed_at: String,
    pub source_version: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub confidence: Option<f64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub reason: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Actor {
    pub health: Reading<f64>,
    pub oxygen: Reading<f64>,
    pub alive: Reading<bool>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Vehicle {
    pub speed: Reading<f64>,
    pub altitude: Reading<f64>,
    pub fuel: Reading<f64>,
    pub shield: Reading<f64>,
    pub gear_deployed: Reading<bool>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct SimState {
    pub protocol_version: u8,
    pub mode: String,
    pub scenario: String,
    pub session_id: String,
    pub revision: u32,
    pub connection: String,
    pub game: String,
    pub actor: Option<Actor>,
    pub vehicle: Option<Vehicle>,
    pub contract: Reading<String>,
}

const FIXTURES: [&str; 9] = [
    include_str!("../../../fixtures/synthetic/menu.json"),
    include_str!("../../../fixtures/synthetic/on-foot.json"),
    include_str!("../../../fixtures/synthetic/eva.json"),
    include_str!("../../../fixtures/synthetic/flight.json"),
    include_str!("../../../fixtures/synthetic/mining.json"),
    include_str!("../../../fixtures/synthetic/quantum.json"),
    include_str!("../../../fixtures/synthetic/death.json"),
    include_str!("../../../fixtures/synthetic/stale.json"),
    include_str!("../../../fixtures/synthetic/reconnect.json"),
];

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScenarioFrame {
    pub state: SimState,
    pub frame_index: usize,
    pub frame_count: usize,
}

pub fn frame(scenario: &str, index: usize) -> Result<ScenarioFrame, &'static str> {
    let position = SCENARIOS
        .iter()
        .position(|name| *name == scenario)
        .ok_or("unknown_scenario")?;
    let frames: Vec<SimState> =
        serde_json::from_str(FIXTURES[position]).map_err(|_| "invalid_fixture")?;
    let state = frames.get(index).ok_or("unknown_frame")?.clone();
    // Fixtures are compiled in, but still fail closed if an edited fixture changes source/mode.
    if state.protocol_version != 1 || state.mode != "simulator" || state.scenario != scenario {
        return Err("invalid_fixture_contract");
    }
    Ok(ScenarioFrame {
        state,
        frame_index: index,
        frame_count: frames.len(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn all_scenarios_are_original_simulator_states() {
        for scenario in SCENARIOS {
            let first = frame(scenario, 0).unwrap();
            for index in 0..first.frame_count {
                let f = frame(scenario, index).unwrap();
                assert_eq!(f.state.mode, "simulator");
                assert_eq!(f.state.contract.origin, "simulator");
                assert!(f.state.session_id.starts_with("sim-"));
            }
        }
    }

    #[test]
    fn zeros_false_and_absent_modules_survive_round_trip() {
        let parked = frame("flight", 0).unwrap().state;
        let vehicle = parked.vehicle.unwrap();
        assert_eq!(vehicle.speed.value, Some(0.0));
        assert_eq!(vehicle.altitude.value, Some(0.0));
        assert_eq!(
            frame("flight", 1)
                .unwrap()
                .state
                .vehicle
                .unwrap()
                .gear_deployed
                .value,
            Some(false)
        );
        assert!(frame("menu", 0).unwrap().state.actor.is_none());
        assert!(frame("on-foot", 0).unwrap().state.vehicle.is_none());
        let quantum = frame("quantum", 0).unwrap().state;
        assert_eq!(quantum.vehicle.unwrap().altitude.value, None);
        let encoded = serde_json::to_value(frame("death", 0).unwrap().state).unwrap();
        assert_eq!(encoded["actor"]["health"]["value"], 0.0);
        assert_eq!(encoded["actor"]["alive"]["value"], false);
    }

    #[test]
    fn frozen_and_reconnect_fixtures_exercise_session_boundaries() {
        let before = frame("stale", 0).unwrap().state;
        let stale = frame("stale", 1).unwrap().state;
        assert_eq!(before.revision, stale.revision);
        assert_eq!(stale.connection, "stale");
        assert_eq!(stale.vehicle.unwrap().speed.quality, "stale");
        assert_eq!(frame("reconnect", 0).unwrap().state.connection, "offline");
        assert!(frame("reconnect", 1).unwrap().state.vehicle.is_none());
        assert_ne!(
            frame("reconnect", 0).unwrap().state.session_id,
            frame("reconnect", 2).unwrap().state.session_id
        );
    }

    #[test]
    fn malformed_scenario_or_index_does_not_default_to_live_state() {
        assert!(frame("../game", 0).is_err());
        assert!(frame("live", 0).is_err());
        assert!(frame("flight", usize::MAX).is_err());
    }
}
