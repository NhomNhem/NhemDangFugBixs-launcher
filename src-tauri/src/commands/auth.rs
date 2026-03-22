use crate::models::user::{AuthRequest, AuthResponse};

const BASE_URL: &str = "https://api.nhomtoong.com";

#[tauri::command]
pub async fn auth_login(username: String, password: String) -> Result<AuthResponse, String> {
    let client = reqwest::Client::new();
    let request = AuthRequest { username, password };

    let response = client
        .post(format!("{}/api/auth/login", BASE_URL))
        .json(&request)
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status() == 401 {
        return Err("authentication".to_string());
    }

    if !response.status().is_success() {
        return Err(format!("HTTP error: {}", response.status()));
    }

    response.json::<AuthResponse>().await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn auth_validate_token(token: String) -> Result<serde_json::Value, String> {
    let client = reqwest::Client::new();

    let response = client
        .get(format!("{}/api/auth/validate", BASE_URL))
        .bearer_auth(&token)
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if !response.status().is_success() {
        return Err("invalid_token".to_string());
    }

    response.json::<serde_json::Value>().await.map_err(|e| e.to_string())
}
