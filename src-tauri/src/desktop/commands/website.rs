// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

const WEBSITE_URL: &str = "https://www.wecamo.io/";

#[tauri::command]
pub fn open_website() -> Result<(), String> {
    open::that_detached(WEBSITE_URL).map_err(|e| e.to_string())
}
