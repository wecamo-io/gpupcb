// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

// BROWSER

#[cfg(target_arch = "wasm32")]
mod wasm;

#[cfg(target_arch = "wasm32")]
pub use wasm::{
    CanvasRenderer, add_simulation_entrypoint_with_wasm, create_renderer_with_wasm,
    get_crosstalk_with_wasm, get_differential_impedance_with_wasm,
    get_effective_dielectric_constant_with_wasm, get_psrr_with_wasm, get_s_parameters_with_wasm,
    get_skew_with_wasm, get_standing_wave_ratio_with_wasm, get_wave_impedance_with_wasm,
    load_hyperlynx_with_wasm, set_frequency_with_wasm, set_grid_density_with_wasm,
    set_timestep_with_wasm, set_visualization_with_wasm,
};

// DESKTOP

#[cfg(not(target_arch = "wasm32"))]
mod desktop;

#[cfg(not(target_arch = "wasm32"))]
use desktop::commands::{
    add_simulation_entrypoint, get_crosstalk, get_differential_impedance,
    get_effective_dielectric_constant, get_psrr, get_s_parameters, get_skew,
    get_standing_wave_ratio, get_wave_impedance, load_hyperlynx_file, open_website, set_frequency,
    set_grid_density, set_time_step, set_visualization,
};

#[cfg(not(target_arch = "wasm32"))]
use desktop::{on_window_event_handler, setup_handler};

#[cfg(not(target_arch = "wasm32"))]
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default();

    #[cfg(feature = "wdio")]
    let builder = builder
        .plugin(tauri_plugin_wdio::init())
        .plugin(tauri_plugin_wdio_webdriver::init());

    builder
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            load_hyperlynx_file,
            set_time_step,
            set_frequency,
            get_wave_impedance,
            get_differential_impedance,
            get_effective_dielectric_constant,
            get_crosstalk,
            get_skew,
            get_standing_wave_ratio,
            get_s_parameters,
            get_psrr,
            set_grid_density,
            set_visualization,
            add_simulation_entrypoint,
            open_website
        ])
        .setup(setup_handler)
        .on_window_event(on_window_event_handler)
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
