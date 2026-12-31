// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

mod control_panel;
mod fdfd;
mod fdtd;
mod hyperlynx;
mod parameters;
mod website;

pub use control_panel::{add_simulation_entrypoint, set_grid_density, set_visualization};
pub use fdfd::set_frequency;
pub use fdtd::set_time_step;
pub use hyperlynx::load_hyperlynx_file;
pub use parameters::*;
pub use website::open_website;
