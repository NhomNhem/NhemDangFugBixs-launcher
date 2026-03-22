// Base URL — override via VITE_API_URL in .env.local for local dev
export const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'https://api.nhomtoong.com/api/v1';

// Tauri store keys
export const STORE_KEYS = {
  ACCESS_TOKEN:    'access_token',
  REFRESH_TOKEN:   'refresh_token',
  REMEMBERED_USER: 'remembered_user',
  INSTALL_DIR:     'install_dir',
  LANGUAGE:        'language',
  // Per-game installed version: key = `game_version_${slug}`
  GAME_VERSION:    (slug: string) => `game_version_${slug}`,
} as const;

/**
 * API_ENDPOINTS — mirrors Golang Fiber routes exactly.
 * Launcher-relevant subset. Full list in docs/04 — Web API Endpoints.
 */
export const API_ENDPOINTS = {
  // ── Health ──────────────────────────────────────────────────────────────
  HEALTH: '/health',

  // ── Auth ────────────────────────────────────────────────────────────────
  AUTH_REGISTER: '/auth/register',
  AUTH_LOGIN:    '/auth/login',
  AUTH_REFRESH:  '/auth/refresh',
  AUTH_LOGOUT:   '/auth/logout',

  // ── User ────────────────────────────────────────────────────────────────
  USER_ME:           '/users/me',
  USER_MY_GAMES:     '/users/me/games',          // game_access list
  USER_GAME_VERSION: (slug: string) =>
    `/users/me/games/${slug}/version`,            // report installed version

  // ── Games (public catalog) ───────────────────────────────────────────────
  GAMES:              '/games',                  // GET — is_active only
  GAME:               (slug: string) => `/games/${slug}`,

  // ── Game version / download (Launcher core) ──────────────────────────────
  GAME_VERSION:       (slug: string) => `/games/${slug}/version`,   // latest production
  GAME_VERSIONS:      (slug: string) => `/games/${slug}/versions`,  // all versions
  GAME_DOWNLOAD_URL:  (slug: string) => `/games/${slug}/download`,  // presigned R2 URL

  // ── Game launch ──────────────────────────────────────────────────────────
  GAME_LAUNCH:        (slug: string) => `/games/${slug}/launch`,    // → zone_ip + launch_token

  // ── Purchase ─────────────────────────────────────────────────────────────
  GAME_PURCHASE:      (slug: string) => `/games/${slug}/purchase`,

  // ── Webhooks ─────────────────────────────────────────────────────────────
  WEBHOOK_PAYMENT: '/webhooks/payment',

  // ── Admin ────────────────────────────────────────────────────────────────
  ADMIN_USERS:              '/admin/users',
  ADMIN_USER:               (id: string) => `/admin/users/${id}`,
  ADMIN_USER_ACCESS:        (id: string) => `/admin/users/${id}/access`,
  ADMIN_USER_ACCESS_GAME:   (userId: string, gameId: string) =>
    `/admin/users/${userId}/access/${gameId}`,
  ADMIN_GAME:               (slug: string) => `/admin/games/${slug}`,

  // ── Launcher-specific extras (not yet in backend — add these) ────────────
  // These endpoints need to be added to the Golang API:
  GAME_SERVER_STATUS: (slug: string) => `/games/${slug}/server-status`,
  GAME_SYSREQ:        (slug: string) => `/games/${slug}/sysreq`,
  GAME_PATCH_NOTES:   (slug: string) => `/games/${slug}/patch-notes`,
  GAME_NEWS:          (slug: string) => `/games/${slug}/news`,
  GAME_NEWS_ITEM:     (slug: string, newsId: number) => `/games/${slug}/news/${newsId}`,
  GAME_STORE:         (slug: string) => `/games/${slug}/store`,
  STORE_ITEM:         (itemId: number) => `/store/items/${itemId}`,
  STORE_PURCHASE:     '/store/purchase',
} as const;
