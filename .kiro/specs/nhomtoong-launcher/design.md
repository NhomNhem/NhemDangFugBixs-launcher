# Design Document — NhomToong Launcher

## Overview

NhomToong Launcher là một desktop application được xây dựng trên Tauri v2 + React 18 + TypeScript. Ứng dụng cung cấp xác thực người dùng, quản lý nhiều game, luồng cài đặt/cập nhật game, và news feed — tất cả trong một cửa sổ borderless với custom frame.

Kiến trúc chia thành hai lớp chính:
- **Frontend (React/TS)**: UI, state management, service calls qua Tauri invoke
- **Backend (Rust/Tauri)**: Download manager, game process management, HTTP calls tới external APIs

---

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph Frontend ["Frontend (React + TypeScript)"]
        UI["UI Components\n(LoginScreen, LauncherScreen,\nTitleBar, Settings)"]
        CTX["React Context\n(AuthContext, GameContext,\nI18nContext)"]
        SVC["Services\n(authService, newsService,\ngameService)"]
        HOOKS["Custom Hooks\n(useAuth, useGameManager,\nuseDownload, useNews, usePing)"]
        STORE_W["lib/tauriStore.ts\n(plugin-store wrapper)"]
    end

    subgraph Tauri ["Tauri Bridge"]
        CMD["Commands\n(auth_login, auth_validate,\nstart_download, launch_game,\nget_version_manifest)"]
        EVT["Events\n(download:progress,\ndownload:complete,\ndownload:error)"]
    end

    subgraph Backend ["Backend (Rust)"]
        AUTH_CMD["commands/auth.rs"]
        GAME_CMD["commands/game.rs"]
        DL_CMD["commands/download.rs"]
        DL_MGR["services/download_manager.rs"]
        GAME_MGR["services/game_manager.rs"]
        MODELS["models/\n(Game, DownloadProgress,\nVersionManifest, User)"]
    end

    subgraph External ["External Services"]
        AUTH_API["Auth API\n(POST /login, GET /validate)"]
        NEWS_API["News API\n(GET /news)"]
        MANIFEST["Version Manifest\n(GET /manifest.json)"]
        CDN["Game CDN\n(file downloads)"]
    end

    UI --> CTX
    UI --> HOOKS
    HOOKS --> SVC
    HOOKS --> CTX
    SVC --> STORE_W
    SVC --> CMD
    CMD --> EVT
    CMD --> AUTH_CMD
    CMD --> GAME_CMD
    CMD --> DL_CMD
    DL_CMD --> DL_MGR
    GAME_CMD --> GAME_MGR
    AUTH_CMD --> AUTH_API
    DL_MGR --> CDN
    DL_MGR --> EVT
    GAME_MGR --> MANIFEST
    SVC --> NEWS_API
```

### Data Flow: Authentication

```mermaid
sequenceDiagram
    participant U as User
    participant LS as LoginScreen
    participant AS as authService
    participant TS as tauriStore
    participant API as Auth API

    U->>LS: submit(username, password)
    LS->>AS: login(username, password)
    AS->>API: POST /login {username, password}
    API-->>AS: 200 {token} | 401 | network error
    alt success
        AS->>TS: set("session_token", token)
        AS->>TS: set("remembered_user", username) [if rememberMe]
        AS-->>LS: {success: true, user}
        LS->>App: navigate to LauncherScreen
    else 401
        AS-->>LS: {error: "authentication"}
        LS->>U: show errors.authentication
    else network error
        AS-->>LS: {error: "network"}
        LS->>U: show errors.network
    end
```

### Data Flow: Download & Install

```mermaid
sequenceDiagram
    participant U as User
    participant LC as LauncherScreen
    participant GC as GameContext
    participant CMD as Tauri Command
    participant DM as DownloadManager (Rust)
    participant CDN as Game CDN

    U->>LC: click Install
    LC->>GC: dispatch installGame(gameId)
    GC->>CMD: invoke("start_download", {gameId})
    CMD->>DM: start_download(game_id)
    loop streaming download
        DM->>CDN: GET /files/{chunk}
        CDN-->>DM: bytes
        DM->>CMD: emit("download:progress", {gameId, percent, speed})
        CMD-->>GC: event listener fires
        GC->>LC: update progress state
    end
    DM->>DM: verify checksums
    DM->>CMD: emit("download:complete", {gameId})
    CMD-->>GC: transition status → patching → ready
```

### Data Flow: Session Persistence

```mermaid
sequenceDiagram
    participant App
    participant AS as authService
    participant TS as tauriStore
    participant API as Auth API

    App->>AS: validateStoredSession()
    AS->>TS: get("session_token")
    alt token exists
        AS->>API: GET /validate {token}
        alt valid
            API-->>AS: 200 {user}
            AS-->>App: navigate to LauncherScreen
        else expired/invalid
            AS->>TS: delete("session_token")
            AS-->>App: navigate to LoginScreen
        end
    else no token
        AS-->>App: navigate to LoginScreen
    end
```

---

## Components and Interfaces

### Frontend Folder Structure

```
src/
├── App.tsx                          # Root: routing + AuthContext provider
├── App.css
├── main.tsx
├── vite-env.d.ts
│
├── components/
│   ├── TitleBar.tsx                 # Custom window chrome (drag + controls)
│   ├── LoginScreen.tsx              # Auth form
│   ├── LauncherScreen.tsx           # Main shell (sidebar + content area)
│   │
│   ├── launcher/
│   │   ├── Sidebar.tsx              # Game list navigation
│   │   ├── GameBanner.tsx           # Hero image + game metadata
│   │   ├── ActionButton.tsx         # Play / Install / Update / progress button
│   │   ├── DownloadProgress.tsx     # Progress bar + speed display
│   │   ├── PingIndicator.tsx        # Server ping with colour thresholds
│   │   ├── NewsSection.tsx          # News feed container
│   │   ├── NewsCard.tsx             # Individual news item card
│   │   └── SettingsPanel.tsx        # Settings overlay/drawer
│   │
│   └── common/
│       ├── LoadingSpinner.tsx       # Reusable spinner
│       └── ErrorMessage.tsx         # Reusable error display
│
├── hooks/
│   ├── useI18n.ts                   # Language state + localStorage (existing)
│   ├── useAuth.ts                   # Auth state, login/logout, session validation
│   ├── useGameManager.ts            # Selected game, status map, install/launch
│   ├── useDownload.ts               # Download progress events listener
│   ├── useNews.ts                   # News fetch + loading/error state
│   └── usePing.ts                   # Periodic ping measurement
│
├── services/
│   ├── authService.ts               # login(), logout(), validateSession()
│   ├── newsService.ts               # fetchNews()
│   └── gameService.ts               # getVersionManifest(), checkForUpdates()
│
├── context/
│   ├── AuthContext.tsx              # AuthProvider + useAuthContext
│   ├── GameContext.tsx              # GameProvider + useGameContext
│   └── I18nContext.tsx              # I18nProvider + useI18nContext (wraps useI18n)
│
├── types/
│   ├── i18n.ts                      # Translation interface + translations (existing)
│   ├── game.ts                      # Game, GameStatus, VersionManifest
│   ├── user.ts                      # User, AuthResponse, SessionState
│   └── news.ts                      # NewsItem, PatchNote
│
└── lib/
    ├── tauriStore.ts                # Typed wrapper around @tauri-apps/plugin-store
    ├── constants.ts                 # API endpoints, store keys, config values
    └── utils.ts                     # formatBytes, formatSpeed, formatDate helpers
```

### Backend Folder Structure

```
src-tauri/src/
├── main.rs                          # Entry point (không thay đổi)
├── lib.rs                           # tauri::Builder setup, plugin registration
│
├── commands/
│   ├── mod.rs                       # pub use tất cả commands
│   ├── auth.rs                      # auth_login, auth_validate_token
│   ├── game.rs                      # get_installed_games, launch_game, get_version_manifest
│   └── download.rs                  # start_download, cancel_download, get_download_status
│
├── services/
│   ├── mod.rs
│   ├── download_manager.rs          # Streaming download, checksum verify, zip extract
│   └── game_manager.rs              # Installed game registry, version comparison
│
└── models/
    ├── mod.rs
    ├── game.rs                      # Game, GameStatus, InstalledGame, VersionManifest
    ├── download.rs                  # DownloadProgress, DownloadError
    └── user.rs                      # User, AuthRequest, AuthResponse
```

### Component Hierarchy

```
App
├── TitleBar
└── [AuthContext.Provider]
    └── [GameContext.Provider]
        └── [I18nContext.Provider]
            ├── LoginScreen          (khi chưa auth)
            │   ├── LanguageSwitcher
            │   └── LoginForm
            └── LauncherScreen       (khi đã auth)
                ├── Sidebar
                │   ├── GameIcon[]
                │   ├── SettingsButton
                │   └── LogoutButton
                ├── GameBanner
                ├── ActionButton
                │   └── DownloadProgress (khi downloading)
                ├── PingIndicator
                ├── NewsSection
                │   └── NewsCard[]
                └── SettingsPanel    (khi settings mở)
```

---

## Data Models

### TypeScript Types

```typescript
// types/game.ts
export type GameStatus =
  | 'not_installed'
  | 'ready'
  | 'downloading'
  | 'patching'
  | 'launching';

export interface Game {
  id: string;
  name: string;
  version: string;           // local installed version, e.g. "1.2.3"
  remoteVersion?: string;    // từ version manifest
  bannerUrl: string;
  iconUrl: string;
  description: string;
  genre: string;
  accentColor: string;       // hex, e.g. "#7c3aed"
  serverName: string;
  serverHost: string;        // để ping
  executablePath?: string;   // path sau khi install
  installDir?: string;
  status: GameStatus;
}

export interface VersionManifest {
  gameId: string;
  version: string;
  files: ManifestFile[];
  totalSize: number;
}

export interface ManifestFile {
  path: string;
  url: string;
  checksum: string;          // SHA-256
  size: number;
}

// types/user.ts
export interface User {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  expiresAt: number;         // unix timestamp
}

export interface SessionState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// types/news.ts
export interface NewsItem {
  id: string;
  title: string;
  thumbnailUrl: string;
  publishedAt: string;       // ISO 8601
  articleUrl: string;
  gameId?: string;           // optional: liên kết với game cụ thể
}

export interface PatchNote {
  version: string;
  gameId: string;
  publishedAt: string;
  changes: string[];
}
```

### Rust Models

```rust
// models/game.rs
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum GameStatus {
    NotInstalled,
    Ready,
    Downloading,
    Patching,
    Launching,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InstalledGame {
    pub id: String,
    pub version: String,
    pub install_dir: String,
    pub executable_path: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VersionManifest {
    pub game_id: String,
    pub version: String,
    pub files: Vec<ManifestFile>,
    pub total_size: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ManifestFile {
    pub path: String,
    pub url: String,
    pub checksum: String,
    pub size: u64,
}

// models/download.rs
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DownloadProgress {
    pub game_id: String,
    pub bytes_downloaded: u64,
    pub total_bytes: u64,
    pub speed_bps: f64,        // bytes per second
    pub percent: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum DownloadError {
    NetworkError(String),
    InsufficientDiskSpace { required: u64, available: u64 },
    ChecksumMismatch { file: String },
    IoError(String),
}

// models/user.rs
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AuthRequest {
    pub username: String,
    pub password: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AuthResponse {
    pub token: String,
    pub user_id: String,
    pub username: String,
    pub expires_at: i64,
}
```

### Tauri Store Keys

```typescript
// lib/constants.ts
export const STORE_KEYS = {
  SESSION_TOKEN: 'session_token',
  REMEMBERED_USER: 'remembered_user',
  INSTALL_DIR: 'install_dir',
  LANGUAGE: 'language',          // mirror của localStorage key
} as const;

export const API_ENDPOINTS = {
  AUTH_LOGIN: '/api/auth/login',
  AUTH_VALIDATE: '/api/auth/validate',
  NEWS: '/api/news',
  VERSION_MANIFEST: (gameId: string) => `/api/games/${gameId}/manifest`,
} as const;
```

---

## Tauri Command Interface

### Frontend → Rust (invoke)

```typescript
// Tất cả invoke calls được wrap trong services/

// Auth
invoke<AuthResponse>('auth_login', { username, password })
invoke<{ valid: boolean; user?: User }>('auth_validate_token', { token })

// Game
invoke<InstalledGame[]>('get_installed_games')
invoke<VersionManifest>('get_version_manifest', { gameId })
invoke<void>('launch_game', { gameId, executablePath })

// Download
invoke<void>('start_download', { gameId, manifest: VersionManifest, installDir })
invoke<void>('cancel_download', { gameId })
```

### Rust → Frontend (events)

```typescript
// useDownload.ts lắng nghe các events này
listen<DownloadProgress>('download:progress', handler)
listen<{ gameId: string }>('download:complete', handler)
listen<{ gameId: string; error: DownloadError }>('download:error', handler)
```

### Rust Command Signatures

```rust
// commands/auth.rs
#[tauri::command]
pub async fn auth_login(
    username: String,
    password: String,
) -> Result<AuthResponse, String>

#[tauri::command]
pub async fn auth_validate_token(
    token: String,
) -> Result<serde_json::Value, String>

// commands/download.rs
#[tauri::command]
pub async fn start_download(
    app: tauri::AppHandle,
    game_id: String,
    manifest: VersionManifest,
    install_dir: String,
) -> Result<(), String>

#[tauri::command]
pub async fn cancel_download(
    game_id: String,
) -> Result<(), String>

// commands/game.rs
#[tauri::command]
pub async fn get_installed_games() -> Result<Vec<InstalledGame>, String>

#[tauri::command]
pub async fn get_version_manifest(
    game_id: String,
) -> Result<VersionManifest, String>

#[tauri::command]
pub async fn launch_game(
    app: tauri::AppHandle,
    game_id: String,
    executable_path: String,
) -> Result<(), String>
```

---

## State Management

Dùng **React Context** (không cần Zustand — app đủ nhỏ, không có cross-cutting state phức tạp).

### AuthContext

```typescript
interface AuthContextValue {
  session: SessionState;
  login: (username: string, password: string, rememberMe: boolean) => Promise<void>;
  logout: () => Promise<void>;
  validateSession: () => Promise<void>;
}
```

### GameContext

```typescript
interface GameContextValue {
  games: Game[];
  selectedGameId: string | null;
  selectGame: (id: string) => void;
  installGame: (gameId: string) => Promise<void>;
  launchGame: (gameId: string) => Promise<void>;
  downloadProgress: Record<string, DownloadProgress>;
  pingValues: Record<string, number>;
}
```

### I18nContext

Wrap `useI18n` hook hiện tại vào Context để tránh prop drilling:

```typescript
interface I18nContextValue {
  t: Translation;
  language: 'en' | 'vi';
  changeLanguage: (lang: 'en' | 'vi') => void;
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Login với credentials hợp lệ luôn gọi POST request

*For any* non-empty username và non-empty password, khi submit form login, authService phải gửi đúng một POST request tới auth endpoint với đúng credentials đó.

**Validates: Requirements 2.2**

### Property 2: Language switch cập nhật tất cả UI strings

*For any* locale trong `['en', 'vi']`, sau khi gọi `changeLanguage(locale)`, tất cả các string được trả về từ `t` phải là bản dịch của locale đó (không còn string nào từ locale cũ).

**Validates: Requirements 3.2**

### Property 3: Language persistence round-trip

*For any* locale trong `['en', 'vi']`, sau khi gọi `changeLanguage(locale)`, đọc `localStorage.getItem('language')` phải trả về đúng locale đó.

**Validates: Requirements 3.3**

### Property 4: Sidebar hiển thị đúng danh sách game

*For any* danh sách games (kể cả rỗng), sidebar phải render đúng số lượng game entries bằng với `games.length`, mỗi entry hiển thị đúng icon/tên của game tương ứng.

**Validates: Requirements 4.1, 4.4**

### Property 5: Click game trong sidebar cập nhật main content

*For any* game trong danh sách, khi click vào game đó trong sidebar, main content area phải hiển thị đúng banner, tên, mô tả, và version của game đó.

**Validates: Requirements 4.2, 5.1, 5.2, 5.3**

### Property 6: Ping colour thresholds

*For any* giá trị ping (số nguyên không âm), màu của ping indicator phải tuân theo: xanh lá nếu ≤ 150ms, vàng nếu > 150ms và ≤ 300ms, đỏ nếu > 300ms.

**Validates: Requirements 5.5, 5.6, 5.7**

### Property 7: Download progress được phản ánh chính xác

*For any* cặp `(bytesDownloaded, totalBytes)` nhận được từ event `download:progress`, progress bar phải hiển thị đúng phần trăm `(bytesDownloaded / totalBytes) * 100` và tốc độ download phải được hiển thị.

**Validates: Requirements 6.3, 6.4**

### Property 8: Game status transitions hợp lệ

*For any* game, khi DownloadManager phát ra `download:complete`, GameContext phải chuyển status của game đó từ `downloading` → `patching` → `ready` theo đúng thứ tự.

**Validates: Requirements 6.5, 6.6**

### Property 9: Network error trong download hiển thị đúng UI

*For any* game đang ở trạng thái `downloading`, khi nhận event `download:error` với `NetworkError`, LauncherScreen phải hiển thị `errors.network` message và nút Retry.

**Validates: Requirements 6.7**

### Property 10: Version comparison kích hoạt update badge

*For any* game đã cài đặt, nếu `remoteVersion > localVersion` (so sánh semver), game đó phải có Update Available badge trong sidebar và status phải được đánh dấu để trigger update flow.

**Validates: Requirements 7.2**

### Property 11: Play button chỉ hiển thị khi status là ready

*For any* game, Play button chỉ được render và enabled khi và chỉ khi `game.status === 'ready'`. Khi status là `launching`, button phải bị disabled.

**Validates: Requirements 8.1, 8.3**

### Property 12: News feed hiển thị đầy đủ thông tin mỗi item

*For any* danh sách NewsItems, mỗi item được render phải hiển thị đủ thumbnail, title, và publication date. Khi click vào item, `plugin-opener` phải được gọi với đúng `articleUrl` của item đó.

**Validates: Requirements 9.1, 9.5, 9.6**

### Property 13: Logout xóa session token

*For any* session token đang được lưu trong plugin-store, sau khi gọi `logout()`, đọc lại store key `session_token` phải trả về `null` hoặc `undefined`.

**Validates: Requirements 10.4**

### Property 14: Settings persistence round-trip

*For any* tập hợp settings (language, installDir), sau khi save, đọc lại từ plugin-store phải trả về đúng các giá trị đã lưu. Các install tiếp theo phải dùng `installDir` mới.

**Validates: Requirements 11.4, 11.5**

---

## Error Handling

### Frontend Error Boundaries

- Mỗi major section (NewsSection, GameBanner) có error state riêng — lỗi ở một section không crash toàn bộ LauncherScreen.
- `ErrorMessage` component dùng chung, nhận `messageKey: keyof Translation['errors']` để đảm bảo i18n.

### Rust Error Handling

- Tất cả commands trả về `Result<T, String>` — error string được map từ `DownloadError` enum.
- `DownloadManager` dùng `tokio::select!` để support cancellation.
- Checksum mismatch sau download → emit `download:error` với `ChecksumMismatch` variant → frontend offer Retry.

### Error → UI Mapping

| Error | UI Message Key | Recovery Action |
|-------|---------------|-----------------|
| HTTP 401 | `errors.authentication` | Retry login |
| Network timeout | `errors.network` | Retry button |
| Insufficient disk | `errors.diskSpace` | None (inform only) |
| File not found | `errors.fileNotFound` | Reinstall button |
| Checksum mismatch | `errors.network` | Retry download |

---

## Testing Strategy

### Dual Testing Approach

Dùng cả unit tests và property-based tests — hai loại bổ sung cho nhau:
- **Unit tests**: Kiểm tra các ví dụ cụ thể, edge cases, error conditions, và integration points
- **Property tests**: Kiểm tra các universal properties trên nhiều inputs được sinh ngẫu nhiên

### Property-Based Testing

**Library**: [fast-check](https://github.com/dubzzz/fast-check) cho TypeScript frontend; [proptest](https://github.com/proptest-rs/proptest) cho Rust backend.

Mỗi property test phải:
- Chạy tối thiểu **100 iterations**
- Có comment tag theo format: `// Feature: nhomtoong-launcher, Property {N}: {property_text}`
- Mỗi Correctness Property trong design này được implement bởi **đúng một** property-based test

Ví dụ:

```typescript
// Feature: nhomtoong-launcher, Property 6: Ping colour thresholds
test('ping colour follows threshold rules', () => {
  fc.assert(
    fc.property(fc.nat(), (ping) => {
      const colour = getPingColour(ping);
      if (ping <= 150) return colour === 'green';
      if (ping <= 300) return colour === 'yellow';
      return colour === 'red';
    }),
    { numRuns: 100 }
  );
});
```

### Unit Testing

**Library**: [Vitest](https://vitest.dev/) + [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) cho frontend; Rust built-in `#[test]` cho backend.

Unit tests tập trung vào:
- Window control button clicks (Requirements 1.2, 1.3, 1.4)
- Auth success/failure paths (Requirements 2.3, 2.4, 2.5)
- Session validation on startup (Requirements 10.1, 10.2, 10.3)
- Settings panel open/close (Requirement 11.1)
- News fetch loading/error states (Requirements 9.2, 9.3, 9.4)
- Game launch flow (Requirements 8.2, 8.4, 8.5)
- Tauri store read/write operations

### Test File Structure

```
src/
└── __tests__/
    ├── components/
    │   ├── TitleBar.test.tsx
    │   ├── LoginScreen.test.tsx
    │   ├── LauncherScreen.test.tsx
    │   └── launcher/
    │       ├── PingIndicator.test.tsx
    │       ├── ActionButton.test.tsx
    │       └── NewsCard.test.tsx
    ├── hooks/
    │   ├── useAuth.test.ts
    │   ├── useGameManager.test.ts
    │   └── useI18n.test.ts
    ├── services/
    │   ├── authService.test.ts
    │   └── newsService.test.ts
    └── lib/
        └── utils.test.ts

src-tauri/src/
└── tests/
    ├── download_manager_test.rs
    ├── game_manager_test.rs
    └── models_test.rs
```
