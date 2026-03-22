pub mod commands;
pub mod models;
pub mod services;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .invoke_handler(tauri::generate_handler![
            commands::auth_login,
            commands::auth_validate_token,
            commands::get_installed_games,
            commands::get_version_manifest,
            commands::launch_game,
            commands::start_download,
            commands::cancel_download,
            commands::get_download_status,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
