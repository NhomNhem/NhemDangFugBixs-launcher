use crate::models::game::VersionManifest;
use crate::models::download::DownloadProgress;
use crate::services::download_manager;

#[tauri::command]
pub async fn start_download(
    app: tauri::AppHandle,
    game_id: String,
    manifest: VersionManifest,
    install_dir: String,
) -> Result<(), String> {
    tokio::spawn(download_manager::start_download(app, game_id, manifest, install_dir));
    Ok(())
}

#[tauri::command]
pub async fn cancel_download(game_id: String) -> Result<(), String> {
    download_manager::cancel_download(&game_id);
    Ok(())
}

#[tauri::command]
pub async fn get_download_status(game_id: String) -> Result<Option<DownloadProgress>, String> {
    Ok(download_manager::get_download_status(&game_id))
}
