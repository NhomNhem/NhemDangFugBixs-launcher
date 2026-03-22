/**
 * apiService.ts — NhomToong Launcher API layer
 *
 * USE_MOCK = true  → dùng mock data từ games.ts (không cần backend)
 * USE_MOCK = false → gọi Golang Fiber API thật trên Fly.io
 *
 * Auth: 2-token system
 *   access_token  — 15 phút, gửi kèm mọi request
 *   refresh_token — 30 ngày, lưu file local, dùng để lấy access_token mới
 */

import { BASE_URL, API_ENDPOINTS, STORE_KEYS } from '../lib/constants';
import { getStoreValue, setStoreValue } from '../lib/tauriStore';
import { GAMES as MOCK_GAMES } from '../data/games';
import type { GameData, NewsItem, StoreItem, ServerStatus, PatchNote } from '../data/games';

export const USE_MOCK = (import.meta.env.VITE_USE_MOCK as string | undefined) !== 'false';

// ── Token helpers ─────────────────────────────────────────────────────────────

async function getAccessToken(): Promise<string | null> {
  return getStoreValue<string>(STORE_KEYS.ACCESS_TOKEN);
}

async function saveTokens(accessToken: string, refreshToken: string): Promise<void> {
  await Promise.all([
    setStoreValue(STORE_KEYS.ACCESS_TOKEN, accessToken),
    setStoreValue(STORE_KEYS.REFRESH_TOKEN, refreshToken),
  ]);
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = await getStoreValue<string>(STORE_KEYS.REFRESH_TOKEN);
  if (!refreshToken) return null;
  try {
    const res = await fetch(BASE_URL + API_ENDPOINTS.AUTH_REFRESH, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!res.ok) return null;
    // Backend wraps: { success: true, data: { accessToken, refreshToken } }
    const json = await res.json() as { success?: boolean; data?: { accessToken: string; refreshToken?: string } } | { accessToken: string };
    const payload = (json && 'data' in json && json.data) ? json.data : json as { accessToken: string };
    const newAccess = (payload as { accessToken: string }).accessToken;
    if (!newAccess) return null;
    await setStoreValue(STORE_KEYS.ACCESS_TOKEN, newAccess);
    return newAccess;
  } catch {
    return null;
  }
}

// ── HTTP helpers ──────────────────────────────────────────────────────────────

async function authHeaders(): Promise<HeadersInit> {
  const token = await getAccessToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request<T>(path: string, options: RequestInit = {}, retry = true): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000); // 8s timeout

  let res: Response;
  try {
    res = await fetch(BASE_URL + path, {
      ...options,
      signal: controller.signal,
      headers: { ...await authHeaders(), ...options.headers },
    });
  } catch (err) {
    clearTimeout(timeout);
    throw err;
  }
  clearTimeout(timeout);

  if (!res.ok) {
    // Backend error format: { "error": "Human message", "code": "ERROR_CODE" }
    const body = await res.json().catch(() => ({})) as { error?: string; code?: string };
    const errCode = body.code ?? body.error ?? `HTTP ${res.status}`;

    console.error('[API] error response:', res.status, JSON.stringify(body));

    // Auto-refresh on 401 — but only for authenticated endpoints (not auth/* itself)
    if (res.status === 401 && retry && !path.startsWith('/auth/')) {
      const newToken = await refreshAccessToken();
      if (newToken) return request<T>(path, options, false);
      throw new Error('SESSION_EXPIRED');
    }

    throw new Error(errCode);
  }

  // Backend wraps responses in { success: true, data: ... }
  const json = await res.json() as { success?: boolean; data?: T } | T;
  if (json && typeof json === 'object' && 'success' in json && 'data' in json) {
    return (json as { success: boolean; data: T }).data;
  }
  return json as T;
}

const get  = <T>(path: string) => request<T>(path);
const post = <T>(path: string, body: unknown) =>
  request<T>(path, { method: 'POST', body: JSON.stringify(body) });
const put  = <T>(path: string, body: unknown) =>
  request<T>(path, { method: 'PUT', body: JSON.stringify(body) });

// ── Auth ──────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  email: string;
  display_name: string;
  role: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: AuthUser;
}

/** Raw shape from backend (camelCase) */
interface ApiAuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    displayName: string;
    systemRole: string;
    status: string;
  };
}

function mapAuthResponse(raw: ApiAuthResponse): AuthResponse {
  return {
    access_token: raw.accessToken,
    refresh_token: raw.refreshToken,
    user: {
      id: raw.user.id,
      email: raw.user.email,
      display_name: raw.user.displayName,
      role: raw.user.systemRole,
    },
  };
}

/**
 * Register — POST /auth/register
 * Backend expects: { email, password, display_name }
 */
export async function register(email: string, password: string, displayName: string): Promise<AuthResponse> {
  if (USE_MOCK) {
    const mock: AuthResponse = {
      access_token: 'mock_access',
      refresh_token: 'mock_refresh',
      user: { id: 'u1', email, display_name: displayName, role: 'user' },
    };
    await saveTokens(mock.access_token, mock.refresh_token);
    return mock;
  }
  const raw = await post<ApiAuthResponse>(API_ENDPOINTS.AUTH_REGISTER, {
    email,
    password,
    display_name: displayName,
  });
  const data = mapAuthResponse(raw);
  await saveTokens(data.access_token, data.refresh_token);
  return data;
}

/**
 * Login — POST /auth/login
 * Backend expects: { email, password, device_info }
 * Returns: { access_token, refresh_token, user }
 */
export async function login(email: string, password: string): Promise<AuthResponse> {
  if (USE_MOCK) {
    if (email === 'admin' && password === 'admin') {
      const mock: AuthResponse = {
        access_token: 'mock_access',
        refresh_token: 'mock_refresh',
        user: { id: 'u1', email: 'admin@nhomtoong.com', display_name: 'Admin', role: 'admin' },
      };
      await saveTokens(mock.access_token, mock.refresh_token);
      return mock;
    }
    throw new Error('INVALID_CREDENTIALS');
  }

  const raw = await post<ApiAuthResponse>(API_ENDPOINTS.AUTH_LOGIN, {
    email,
    password,
    device_info: 'Launcher-Win',
  });
  const data = mapAuthResponse(raw);
  await saveTokens(data.access_token, data.refresh_token);
  return data;
}

export async function logout(): Promise<void> {
  if (!USE_MOCK) {
    await post(API_ENDPOINTS.AUTH_LOGOUT, {}).catch(() => {});
  }
  await Promise.all([
    setStoreValue(STORE_KEYS.ACCESS_TOKEN, null),
    setStoreValue(STORE_KEYS.REFRESH_TOKEN, null),
  ]);
}

// ── User ──────────────────────────────────────────────────────────────────────

export interface UserProfile {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  role: string;
  status: 'active' | 'banned' | 'suspended';
}

export async function fetchUserProfile(): Promise<UserProfile> {
  if (USE_MOCK) {
    return { id: 'u1', email: 'admin@nhomtoong.com', display_name: 'Admin', avatar_url: null, role: 'admin', status: 'active' };
  }
  return get<UserProfile>(API_ENDPOINTS.USER_ME);
}

/**
 * GET /users/me/games — slugs of games user has access to
 * Backend returns game_access rows joined with games
 */
export interface UserGameAccess {
  id: string;
  slug: string;
  title: string;
  type: 'mmo' | 'coop' | 'online';
  access_type: 'purchased' | 'beta' | 'gifted' | 'trial';
  expires_at: string | null;
}

export async function fetchUserLibrary(): Promise<UserGameAccess[]> {
  if (USE_MOCK) {
    return [{ id: 'g1', slug: 'arch', title: 'ARCHSURVIVAL', type: 'mmo', access_type: 'purchased', expires_at: null }];
  }
  return get<UserGameAccess[]>(API_ENDPOINTS.USER_MY_GAMES);
}

export async function updatePassword(currentPassword: string, newPassword: string): Promise<void> {
  if (USE_MOCK) return;
  await put(API_ENDPOINTS.USER_ME, { current_password: currentPassword, new_password: newPassword });
}

// ── Games catalog ─────────────────────────────────────────────────────────────

/** Raw shape returned by GET /games from the Golang backend */
interface ApiGame {
  id: string;
  slug: string;
  title: string;
  description: string;
  type: string;
  price: number;
  is_active: boolean;
  banner_url?: string;
  icon_url?: string;
}

/** Map backend ApiGame → frontend GameData (fills missing fields with defaults) */
function mapApiGame(g: ApiGame): GameData {
  // Match mock by slug for accent color only — all other data comes from API
  const mock = MOCK_GAMES.find(m => m.id === g.slug || m.id === g.id);
  return {
    id: g.slug,
    name: g.title,
    accent: mock?.accent ?? '#ef4444',
    banner: g.banner_url ?? mock?.banner ?? '',
    icon: g.icon_url ?? mock?.icon,
    desc: g.description,
    descEn: mock?.descEn,
    state: g.price === 0 ? 'install' : 'buy',
    price: g.price,
    version: mock?.version ?? '0.0.0',
    serverStatus: mock?.serverStatus ?? { level: 'ok', message: 'Online', detail: '' },
    sysreq: null as unknown as GameData['sysreq'],
    patchNotes: [],
    news: [],
    storeItems: [],
  };
}

export async function fetchGames(): Promise<GameData[]> {
  if (USE_MOCK) return MOCK_GAMES;
  const apiGames = await get<ApiGame[]>(API_ENDPOINTS.GAMES);
  // Filter out placeholder/test games that have no banner
  return apiGames.filter(g => g.banner_url).map(mapApiGame);
}

export async function fetchGame(slug: string): Promise<GameData> {
  if (USE_MOCK) {
    const g = MOCK_GAMES.find(g => g.id === slug);
    if (!g) throw new Error(`Game not found: ${slug}`);
    return g;
  }
  const g = await get<ApiGame>(API_ENDPOINTS.GAME(slug));
  return mapApiGame(g);
}

// ── Game version / download ───────────────────────────────────────────────────

export interface GameVersion {
  id: string;
  game_id: string;
  version_string: string;
  download_url: string;       // Cloudflare R2 presigned URL
  checksum_sha256: string;
  size_bytes: number;
  release_notes: string | null;
  is_mandatory: boolean;
}

/**
 * GET /games/:slug/version — latest production version
 * Launcher uses this to check for updates on startup
 */
export async function fetchLatestVersion(slug: string): Promise<GameVersion> {
  if (USE_MOCK) {
    const g = MOCK_GAMES.find(g => g.id === slug)!;
    return {
      id: 'v1', game_id: slug,
      version_string: g.version,
      download_url: 'https://mock-r2.cloudflare.com/game.zip',
      checksum_sha256: 'mock_sha256',
      size_bytes: 38 * 1024 * 1024 * 1024,
      release_notes: g.patchNotes[0]?.changes.join('\n') ?? null,
      is_mandatory: false,
    };
  }
  return get<GameVersion>(API_ENDPOINTS.GAME_VERSION(slug));
}

/**
 * POST /users/me/games/:slug/version — report installed version to backend (analytics)
 */
export async function reportInstalledVersion(slug: string, version: string): Promise<void> {
  if (USE_MOCK) return;
  await post(API_ENDPOINTS.USER_GAME_VERSION(slug), { version });
}

// ── Game launch ───────────────────────────────────────────────────────────────

export interface LaunchInfo {
  zone_ip: string;
  zone_port: number;
  launch_token: string;   // one-time token, 5 min TTL — Fishnet zone verifies this
  expires_at: string;
}

/**
 * GET /games/:slug/launch
 * Requires: verifyToken + requireGameAccess middleware on backend
 */
export async function fetchLaunchInfo(slug: string): Promise<LaunchInfo> {
  if (USE_MOCK) {
    return { zone_ip: '127.0.0.1', zone_port: 7770, launch_token: 'mock_launch_token', expires_at: new Date(Date.now() + 5 * 60000).toISOString() };
  }
  return get<LaunchInfo>(API_ENDPOINTS.GAME_LAUNCH(slug));
}
// ── Purchase ──────────────────────────────────────────────────────────────────

export interface PurchaseGamePayload {
  type: 'self' | 'gift' | 'key';
  recipient_username?: string;
  payment_ref?: string;       // Stripe/PayOS payment intent ID
}

export async function purchaseGame(slug: string, payload: PurchaseGamePayload): Promise<{ ok: boolean; access_type: string }> {
  if (USE_MOCK) return { ok: true, access_type: 'purchased' };
  return post(API_ENDPOINTS.GAME_PURCHASE(slug), payload);
}

// ── Server status (new endpoint — needs backend) ──────────────────────────────

export async function fetchServerStatus(slug: string): Promise<ServerStatus> {
  if (USE_MOCK) return MOCK_GAMES.find(g => g.id === slug)!.serverStatus;
  return get<ServerStatus>(API_ENDPOINTS.GAME_SERVER_STATUS(slug));
}

// ── Sysreq (new endpoint — needs backend) ────────────────────────────────────

export async function fetchSysReq(slug: string): Promise<GameData['sysreq']> {
  if (USE_MOCK) return MOCK_GAMES.find(g => g.id === slug)!.sysreq;
  return get<GameData['sysreq']>(API_ENDPOINTS.GAME_SYSREQ(slug));
}

// ── Patch notes (new endpoint — needs backend) ───────────────────────────────

export async function fetchPatchNotes(slug: string): Promise<PatchNote[]> {
  if (USE_MOCK) return MOCK_GAMES.find(g => g.id === slug)!.patchNotes;
  return get<PatchNote[]>(API_ENDPOINTS.GAME_PATCH_NOTES(slug));
}

// ── News (new endpoint — needs backend) ──────────────────────────────────────

interface ApiNewsItem {
  id: number | string;
  tag: string;
  tagColor: string;
  title: string;
  excerpt: string;
  date: string;
  image?: string;
  image_url?: string;
  featured: boolean;
  body: string;
}

function mapNewsItem(n: ApiNewsItem): NewsItem {
  return {
    id: typeof n.id === 'string' ? parseInt(n.id) || 0 : n.id,
    tag: n.tag,
    tagColor: n.tagColor,
    title: n.title,
    excerpt: n.excerpt,
    date: n.date,
    image: n.image ?? n.image_url ?? '',
    featured: n.featured,
    body: n.body,
  };
}

export async function fetchNews(slug: string): Promise<NewsItem[]> {
  if (USE_MOCK) return MOCK_GAMES.find(g => g.id === slug)?.news ?? [];
  const raw = await get<ApiNewsItem[]>(API_ENDPOINTS.GAME_NEWS(slug));
  return raw.map(mapNewsItem);
}

export async function fetchNewsItem(slug: string, newsId: number): Promise<NewsItem> {
  if (USE_MOCK) {
    const item = MOCK_GAMES.find(g => g.id === slug)?.news.find(n => n.id === newsId);
    if (!item) throw new Error('News item not found');
    return item;
  }
  const raw = await get<ApiNewsItem>(API_ENDPOINTS.GAME_NEWS_ITEM(slug, newsId));
  return mapNewsItem(raw);
}

// ── Store (new endpoint — needs backend) ─────────────────────────────────────

interface ApiStoreItem {
  id: number | string;
  name: string;
  category: string;
  price: number;
  rarity: string;
  rarityColor: string;
  image?: string;
  image_url?: string;
  badge: string | null;
}

function mapStoreItem(s: ApiStoreItem): StoreItem {
  return {
    id: typeof s.id === 'string' ? parseInt(s.id) || 0 : s.id,
    name: s.name,
    category: s.category,
    price: s.price,
    rarity: s.rarity,
    rarityColor: s.rarityColor,
    image: s.image ?? s.image_url ?? '',
    badge: s.badge,
  };
}

export async function fetchStoreItems(slug: string, category?: string): Promise<StoreItem[]> {
  if (USE_MOCK) {
    const items = MOCK_GAMES.find(g => g.id === slug)?.storeItems ?? [];
    return category && category !== 'All' ? items.filter(i => i.category === category) : items;
  }
  const path = API_ENDPOINTS.GAME_STORE(slug) + (category && category !== 'All' ? `?category=${category}` : '');
  const raw = await get<ApiStoreItem[]>(path);
  return raw.map(mapStoreItem);
}

export async function purchaseStoreItem(itemId: number, slug: string): Promise<{ success: boolean }> {
  if (USE_MOCK) return { success: true };
  return post(API_ENDPOINTS.STORE_PURCHASE, { item_id: itemId, game_slug: slug });
}
