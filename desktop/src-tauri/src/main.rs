#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;

/// Privacy-first status hook.
/// Screenshot capture (using the `screenshots` crate + presigned R2 PUT) and
/// active-window title inspection can be enabled per-platform here after granting
/// macOS Screen Recording permission & Windows installer signing.
#[tauri::command]
fn set_tray_status(app: tauri::AppHandle, status: String) -> Result<(), String> {
    if let Some(win) = app.get_webview_window("main") {
        let title = format!("TimeSlash Agent — {}", status);
        let _ = win.set_title(&title);
    }
    Ok(())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![set_tray_status])
        .run(tauri::generate_context!())
        .expect("error while running TimeSlash Agent");
}
