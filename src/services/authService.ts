import { invoke } from '@tauri-apps/api/core';
import { STORE_KEYS } from '../lib/constants';
import { getStoreValue, setStoreValue, deleteStoreValue } from '../lib/tauriStore';
import type { AuthResponse, User } from '../types/user';

export async function login(username: string, password: string): Promise<AuthResponse> {
  const response = await invoke<AuthResponse>('auth_login', { username, password });
  await setStoreValue(STORE_KEYS.SESSION_TOKEN, response.token);
  return response;
}

export async function logout(): Promise<void> {
  await deleteStoreValue(STORE_KEYS.SESSION_TOKEN);
}

export async function validateSession(): Promise<{ valid: boolean; user?: User } | null> {
  const token = await getStoreValue<string>(STORE_KEYS.SESSION_TOKEN);
  if (!token) return null;
  return invoke<{ valid: boolean; user?: User }>('auth_validate_token', { token });
}

export async function getRememberedUser(): Promise<string | null> {
  return getStoreValue<string>(STORE_KEYS.REMEMBERED_USER);
}
