// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

pub mod renderer;

#[cfg(target_os = "linux")]
pub use renderer::OffscreenRenderer;
pub use renderer::Renderer;
