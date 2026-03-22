import { load } from '@tauri-apps/plugin-store';

const STORE_FILE = 'launcher.json';

async function getStore() {
  return load(STORE_FILE);
}

export async function getStoreValue<T>(key: string): Promise<T | null> {
  const store = await getStore();
  const value = await store.get<T>(key);
  return value ?? null;
}

export async function setStoreValue<T>(key: string, value: T): Promise<void> {
  const store = await getStore();
  await store.set(key, value);
  await store.save();
}

export async function deleteStoreValue(key: string): Promise<void> {
  const store = await getStore();
  await store.delete(key);
  await store.save();
}
