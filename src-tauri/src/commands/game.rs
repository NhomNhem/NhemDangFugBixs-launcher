use crate::models::game::{InstalledGame, VersionManifest};
use crate::services::game_manager::GameManager;

const BASE_URL: &str = "https://api.nhomtoong.com";

#[tauri::command]
pub async fn get_installed_games() -> Result<Vec<InstalledGame>, String> {
    let manager = GameManager::new();
    Ok(manager.get_installed_games())
}

#[tauri::command]
pub async fn get_version_manifest(game_id: String) -> Result<VersionManifest, String> {
    let client = reqwest::Client::new();
    let url = format!("{}/api/games/{}/manifest", BASE_URL, game_id);

    let response = client
        .get(&url)
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if !response.status().is_success() {
        return Err(format!("Failed to fetch manifest: {}", response.status()));
    }

    response.json::<VersionManifest>().await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn launch_game(
    _app: tauri::AppHandle,
    _game_id: String,
    executable_path: String,
) -> Result<(), String> {
    std::process::Command::new(&executable_path)
        .spawn()
        .map_err(|e| {
            if e.kind() == std::io::ErrorKind::NotFound {
                "fileNotFound".to_string()
            } else {
                e.to_string()
            }
        })?;
    Ok(())
}
