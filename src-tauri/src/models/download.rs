use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DownloadProgress {
    pub game_id: String,
    pub bytes_downloaded: u64,
    pub total_bytes: u64,
    pub speed_bps: f64,
    pub percent: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum DownloadError {
    NetworkError(String),
    InsufficientDiskSpace { required: u64, available: u64 },
    ChecksumMismatch { file: String },
    IoError(String),
}
