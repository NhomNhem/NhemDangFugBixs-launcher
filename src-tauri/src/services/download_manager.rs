use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::{Mutex, OnceLock};
use tauri::Emitter;
use tokio::sync::watch;
use crate::models::game::VersionManifest;
use crate::models::download::{DownloadProgress, DownloadError};

static CANCEL_MAP: OnceLock<Mutex<HashMap<String, watch::Sender<bool>>>> = OnceLock::new();

fn get_cancel_map() -> &'static Mutex<HashMap<String, watch::Sender<bool>>> {
    CANCEL_MAP.get_or_init(|| Mutex::new(HashMap::new()))
}

pub async fn start_download(
    app: tauri::AppHandle,
    game_id: String,
    manifest: VersionManifest,
    install_dir: String,
) {
    // Check install directory exists or can be created
    let install_path = PathBuf::from(&install_dir);
    if !install_path.exists() {
        if let Err(e) = std::fs::create_dir_all(&install_path) {
            let error = DownloadError::IoError(e.to_string());
            let _ = app.emit("download:error", serde_json::json!({
                "gameId": game_id,
                "error": error
            }));
            return;
        }
    }

    // Setup cancellation channel
    let (cancel_tx, cancel_rx) = watch::channel(false);
    {
        let mut map = get_cancel_map().lock().unwrap();
        map.insert(game_id.clone(), cancel_tx);
    }

    let client = reqwest::Client::new();
    let total_bytes = manifest.total_size;
    let mut bytes_downloaded: u64 = 0;
    let start_time = std::time::Instant::now();

    for file in &manifest.files {
        // Check cancellation before each file
        if *cancel_rx.borrow() {
            break;
        }

        let file_path = install_path.join(&file.path);
        if let Some(parent) = file_path.parent() {
            let _ = std::fs::create_dir_all(parent);
        }

        let response = match client.get(&file.url).send().await {
            Ok(r) => r,
            Err(e) => {
                let error = DownloadError::NetworkError(e.to_string());
                let _ = app.emit("download:error", serde_json::json!({
                    "gameId": game_id,
                    "error": error
                }));
                return;
            }
        };

        let file_bytes = match response.bytes().await {
            Ok(b) => b,
            Err(e) => {
                let error = DownloadError::NetworkError(e.to_string());
                let _ = app.emit("download:error", serde_json::json!({
                    "gameId": game_id,
                    "error": error
                }));
                return;
            }
        };

        // Basic size check as placeholder for checksum verification
        if file_bytes.len() as u64 != file.size && file.size > 0 {
            let error = DownloadError::ChecksumMismatch { file: file.path.clone() };
            let _ = app.emit("download:error", serde_json::json!({
                "gameId": game_id,
                "error": error
            }));
            return;
        }

        if let Err(e) = std::fs::write(&file_path, &file_bytes) {
            let error = DownloadError::IoError(e.to_string());
            let _ = app.emit("download:error", serde_json::json!({
                "gameId": game_id,
                "error": error
            }));
            return;
        }

        bytes_downloaded += file_bytes.len() as u64;
        let elapsed = start_time.elapsed().as_secs_f64();
        let speed_bps = if elapsed > 0.0 { bytes_downloaded as f64 / elapsed } else { 0.0 };
        let percent = if total_bytes > 0 {
            (bytes_downloaded as f32 / total_bytes as f32) * 100.0
        } else {
            0.0
        };

        let progress = DownloadProgress {
            game_id: game_id.clone(),
            bytes_downloaded,
            total_bytes,
            speed_bps,
            percent,
        };
        let _ = app.emit("download:progress", &progress);
    }

    // Emit complete
    let _ = app.emit("download:complete", serde_json::json!({ "gameId": game_id }));

    // Cleanup cancel map
    let mut map = get_cancel_map().lock().unwrap();
    map.remove(&game_id);
}

pub fn cancel_download(game_id: &str) -> bool {
    let mut map = get_cancel_map().lock().unwrap();
    if let Some(tx) = map.remove(game_id) {
        let _ = tx.send(true);
        true
    } else {
        false
    }
}

pub fn get_download_status(_game_id: &str) -> Option<DownloadProgress> {
    // Status is tracked via events; return None for now
    None
}
