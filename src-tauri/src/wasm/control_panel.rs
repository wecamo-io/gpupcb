// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

use hyperlynx_parser::model::Pin;
use serde::{Deserialize, Serialize};
use wasm_bindgen::prelude::*;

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

#[wasm_bindgen]
pub fn set_grid_density_with_wasm(value: f64) -> f64 {
    value
}

// null will turn visualization map off in the future
#[wasm_bindgen]
pub fn set_visualization_with_wasm(value: JsValue) -> Result<JsValue, JsValue> {
    let visualization: Option<Visualization> =
        serde_wasm_bindgen::from_value(value).map_err(|e| JsValue::from_str(&e.to_string()))?;

    serde_wasm_bindgen::to_value(&visualization).map_err(|e| JsValue::from_str(&e.to_string()))
}

// this will be further developed when making first FDTD simulation
#[wasm_bindgen]
pub fn add_simulation_entrypoint_with_wasm(
    method: JsValue,
    entrypoint: JsValue,
) -> Result<JsValue, JsValue> {
    let _: Method =
        serde_wasm_bindgen::from_value(method).map_err(|e| JsValue::from_str(&e.to_string()))?;
    let entrypoint: Entrypoint = serde_wasm_bindgen::from_value(entrypoint)
        .map_err(|e| JsValue::from_str(&e.to_string()))?;

    serde_wasm_bindgen::to_value(&entrypoint).map_err(|e| JsValue::from_str(&e.to_string()))
}
