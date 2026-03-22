use std::collections::HashMap;
use crate::models::game::InstalledGame;

pub struct GameManager {
    pub installed_games: HashMap<String, InstalledGame>,
}

impl GameManager {
    pub fn new() -> Self {
        Self {
            installed_games: HashMap::new(),
        }
    }

    pub fn get_installed_games(&self) -> Vec<InstalledGame> {
        self.installed_games.values().cloned().collect()
    }

    pub fn register_game(&mut self, game: InstalledGame) {
        self.installed_games.insert(game.id.clone(), game);
    }

    /// Returns true if remote version is newer than local version
    pub fn compare_versions(local: &str, remote: &str) -> bool {
        let parse = |v: &str| -> (u32, u32, u32) {
            let parts: Vec<u32> = v.split('.').filter_map(|p| p.parse().ok()).collect();
            (
                parts.get(0).copied().unwrap_or(0),
                parts.get(1).copied().unwrap_or(0),
                parts.get(2).copied().unwrap_or(0),
            )
        };
        let (lmaj, lmin, lpatch) = parse(local);
        let (rmaj, rmin, rpatch) = parse(remote);
        (rmaj, rmin, rpatch) > (lmaj, lmin, lpatch)
    }
}
