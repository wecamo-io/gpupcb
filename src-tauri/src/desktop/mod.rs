// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

pub mod commands;

use raw_window_handle::{HasDisplayHandle, HasWindowHandle};
use std::sync::Mutex;
use tauri::Manager;

struct State {
    renderer: renderer::Renderer,
    _window: tauri::WebviewWindow,
}

pub fn setup_handler(app: &mut tauri::App) -> Result<(), Box<dyn std::error::Error>> {
    let window = app
        .get_webview_window("main")
        .expect("Main window not found");

    let size = window.inner_size()?;

    let window_handle = window
        .window_handle()
        .expect("Cannot get window handle")
        .as_raw();

    let display_handle = window
        .display_handle()
        .expect("Cannot get display handle")
        .as_raw();

    let target = wgpu::SurfaceTargetUnsafe::RawHandle {
        raw_display_handle: Some(display_handle),
        raw_window_handle: window_handle,
    };

    let mut renderer =
        pollster::block_on(unsafe { renderer::Renderer::new(target, size.width, size.height) })?;

    renderer.resize(size.width, size.height);
    renderer.render()?;

    app.manage(Mutex::new(State {
        renderer,
        _window: window.clone(),
    }));

    Ok(())
}

pub fn on_window_event_handler(window: &tauri::Window, event: &tauri::WindowEvent) {
    if let tauri::WindowEvent::Resized(size) = event {
        let state = window.state::<Mutex<State>>();

        if let Ok(mut state) = state.lock() {
            state.renderer.resize(size.width, size.height);

            if let Err(error) = state.renderer.render() {
                eprintln!("Renderer error: {error}");
            }
        }
    }
}
