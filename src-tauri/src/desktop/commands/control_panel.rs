// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

use hyperlynx_parser::model::Pin;
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
pub enum Visualization {
    PoyntingVector,
    CurrentDensity,
    PowerDissipation,
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
pub enum Method {
    FDTD,
    FDFD,
}

#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct Entrypoint {
    pub net: String,
    pub pin: Pin,
}

#[tauri::command]
pub fn set_grid_density(value: f64) -> f64 {
    value
}

// None of Option<T> enum will turn visualization map off in the future
#[tauri::command]
pub fn set_visualization(value: Option<Visualization>) -> Option<Visualization> {
    value
}

// this will be further developed when making first FDTD simulation
#[tauri::command]
pub fn add_simulation_entrypoint(method: Method, entrypoint: Entrypoint) -> Entrypoint {
    let _ = method;

    entrypoint
}
