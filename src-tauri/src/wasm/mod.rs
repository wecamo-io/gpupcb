// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

mod control_panel;
mod fdfd;
mod fdtd;
mod hyperlynx;
mod parameters;
mod renderer;

pub use control_panel::{
    add_simulation_entrypoint_with_wasm, set_grid_density_with_wasm, set_visualization_with_wasm,
};
pub use fdfd::set_frequency_with_wasm;
pub use fdtd::set_timestep_with_wasm;
pub use hyperlynx::load_hyperlynx_with_wasm;
pub use parameters::*;
pub use renderer::{CanvasRenderer, create_renderer_with_wasm};
