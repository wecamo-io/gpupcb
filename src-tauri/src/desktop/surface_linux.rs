// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

use anyhow::Context;
use gtk::{cairo, gdk, glib, prelude::*};
use renderer::OffscreenRenderer;
use tauri::Manager;
use webkit2gtk::WebViewExt;

pub fn setup_handler(app: &mut tauri::App) -> Result<(), Box<dyn std::error::Error>> {
    let window = app
        .get_webview_window("main")
        .context("Main window not found")?;

    let renderer = pollster::block_on(OffscreenRenderer::new())?;

    window.with_webview(move |webview| {
        if let Err(err) = attach(webview.inner(), renderer) {
            eprintln!("Cannot attach the surface: {}", err);
        }
    })?;

    Ok(())
}

pub fn on_window_event_handler(_window: &tauri::Window, _event: &tauri::WindowEvent) {}

// move the webview into an overlay on top of the drawing area
fn attach(webview: webkit2gtk::WebView, renderer: OffscreenRenderer) -> anyhow::Result<()> {
    let container = webview
        .parent()
        .and_then(|parent| parent.downcast::<gtk::Box>().ok())
        .context("The webview is not placed in a GtkBox")?;

    let overlay = gtk::Overlay::new();
    let area = gtk::DrawingArea::new();
    let renderer = std::cell::RefCell::new(renderer);

    area.connect_draw(move |area, context| {
        if let Err(err) = paint(&mut renderer.borrow_mut(), area, context) {
            eprintln!("Renderer error: {}", err);
        }

        glib::Propagation::Stop
    });

    container.remove(&webview);
    overlay.add(&area);
    overlay.add_overlay(&webview);
    container.pack_start(&overlay, true, true, 0);
    webview.set_background_color(&gdk::RGBA::new(0.0, 0.0, 0.0, 0.0));
    overlay.show_all();
    webview.grab_focus();

    Ok(())
}

fn paint(
    renderer: &mut OffscreenRenderer,
    area: &gtk::DrawingArea,
    context: &cairo::Context,
) -> anyhow::Result<()> {
    let scale = area.scale_factor();
    let width = area.allocated_width() * scale;
    let height = area.allocated_height() * scale;

    let pixels = renderer.render(width as u32, height as u32)?;
    let frame = cairo::ImageSurface::create_for_data(
        pixels,
        cairo::Format::ARgb32,
        width,
        height,
        width * 4,
    )?;

    frame.set_device_scale(scale.into(), scale.into());
    context.set_source_surface(&frame, 0.0, 0.0)?;
    context.paint()?;

    Ok(())
}
