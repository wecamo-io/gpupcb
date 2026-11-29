// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

use renderer::Renderer;
use wasm_bindgen::prelude::{JsError, wasm_bindgen};
use web_sys::HtmlCanvasElement;

#[wasm_bindgen]
pub struct CanvasRenderer(Renderer);

#[wasm_bindgen]
impl CanvasRenderer {
    pub fn draw(&mut self, width: u32, height: u32) -> Result<(), JsError> {
        self.0.resize(width, height);
        self.0.render().map_err(to_js_error)
    }
}

#[wasm_bindgen]
pub async fn create_renderer_with_wasm(
    canvas: HtmlCanvasElement,
    width: u32,
    height: u32,
) -> Result<CanvasRenderer, JsError> {
    Renderer::from_canvas(canvas, width, height)
        .await
        .map(CanvasRenderer)
        .map_err(to_js_error)
}

fn to_js_error(error: anyhow::Error) -> JsError {
    JsError::new(&format!("{error:#}"))
}
