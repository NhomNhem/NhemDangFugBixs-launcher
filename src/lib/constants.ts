export const BASE_URL = 'https://api.nhomtoong.com';

export const STORE_KEYS = {
  SESSION_TOKEN: 'session_token',
  REMEMBERED_USER: 'remembered_user',
  INSTALL_DIR: 'install_dir',
  LANGUAGE: 'language',
} as const;

export const API_ENDPOINTS = {
  AUTH_LOGIN: '/api/auth/login',
  AUTH_VALIDATE: '/api/auth/validate',
  NEWS: '/api/news',
  VERSION_MANIFEST: (gameId: string) => `/api/games/${gameId}/manifest`,
} as const;
