// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

pub mod commands;

#[cfg_attr(target_os = "linux", path = "surface_linux.rs")]
mod surface;

pub use surface::{on_window_event_handler, setup_handler};
