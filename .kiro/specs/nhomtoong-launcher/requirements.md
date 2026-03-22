# Requirements Document

## Introduction

NhomToong Launcher is a Tauri + React + TypeScript desktop application that serves as a game launcher. It provides user authentication, multi-game management, game installation and update workflows, and a news feed — all within a custom-framed, borderless window. The UI is bilingual (Vietnamese/English) and references an existing mockup prototype. The project already has a skeleton with `LoginScreen.tsx`, `LauncherScreen.tsx`, `TitleBar.tsx`, and a `useI18n` hook.

## Glossary

- **Launcher**: The NhomToong Launcher desktop application built with Tauri v2 + React 18 + TypeScript.
- **AuthService**: The module responsible for authenticating users against a remote backend API.
- **GameManager**: The module responsible for tracking installed games, versions, and triggering install/update/launch operations.
- **DownloadManager**: The Tauri backend (Rust) module responsible for downloading and verifying game files.
- **I18nService**: The translation/localisation service backed by `useI18n` hook and `translations` map.
- **TitleBar**: The custom window chrome component providing drag region and window controls.
- **LoginScreen**: The authentication UI screen.
- **LauncherScreen**: The main post-login UI screen containing the sidebar, game banner, and news feed.
- **Game**: A game entry with metadata (id, name, version, banner image, description, accent colour, server info).
- **GameStatus**: An enum of `not_installed | ready | downloading | patching | launching`.
- **User**: An authenticated player with a username and session token.
- **PatchNote**: A versioned changelog entry for a Game.
- **NewsItem**: A news or announcement entry displayed in the launcher news feed.

---

## Requirements

### Requirement 1: Custom Window Frame and Controls

**User Story:** As a user, I want a custom title bar with window controls, so that the launcher looks like a polished game client rather than a generic OS window.

#### Acceptance Criteria

1. THE TitleBar SHALL render a drag region that allows the user to move the window by clicking and dragging.
2. WHEN the user clicks the minimize button, THE TitleBar SHALL call `appWindow.minimize()`.
3. WHEN the user clicks the maximize/restore button, THE TitleBar SHALL call `appWindow.toggleMaximize()`.
4. WHEN the user clicks the close button, THE TitleBar SHALL call `appWindow.close()`.
5. THE Launcher SHALL display the application name "NhomToong Launcher" and a logo icon inside the TitleBar.
6. THE Launcher window SHALL have `decorations: false` and `transparent: true` set in `tauri.conf.json` so the OS frame is hidden.

---

### Requirement 2: User Authentication

**User Story:** As a player, I want to log in with my username and password, so that I can access my personalised launcher and game library.

#### Acceptance Criteria

1. THE LoginScreen SHALL display a username text input and a password input with a show/hide toggle.
2. WHEN the user submits the login form with a non-empty username and non-empty password, THE AuthService SHALL send a POST request to the configured authentication endpoint.
3. WHEN the AuthService receives a successful response (HTTP 200 with a session token), THE Launcher SHALL transition from LoginScreen to LauncherScreen and store the session token in `@tauri-apps/plugin-store`.
4. IF the AuthService receives an HTTP 401 response, THEN THE LoginScreen SHALL display the `errors.authentication` localised error message below the submit button.
5. IF the AuthService receives a network error, THEN THE LoginScreen SHALL display the `errors.network` localised error message below the submit button.
6. WHILE the login request is in-flight, THE LoginScreen SHALL display a loading spinner inside the submit button and disable the submit button.
7. WHERE the user has previously logged in with "Remember Me" enabled, THE LoginScreen SHALL pre-populate the username field from `@tauri-apps/plugin-store` on mount.
8. WHEN the user clicks "Forgot Password?", THE Launcher SHALL open the password-reset URL in the system browser using `@tauri-apps/plugin-opener`.
9. WHEN the user clicks "Register", THE Launcher SHALL open the registration URL in the system browser using `@tauri-apps/plugin-opener`.

---

### Requirement 3: Language Switching

**User Story:** As a user, I want to switch between Vietnamese and English, so that I can use the launcher in my preferred language.

#### Acceptance Criteria

1. THE I18nService SHALL support exactly two locales: `en` (English) and `vi` (Vietnamese).
2. WHEN the user selects a language from the language switcher, THE I18nService SHALL update all visible UI strings to the selected locale immediately without a page reload.
3. THE I18nService SHALL persist the selected locale to `localStorage` under the key `language`.
4. WHEN the Launcher initialises, THE I18nService SHALL read the persisted locale from `localStorage` and apply it; IF no persisted value exists, THE I18nService SHALL default to `vi`.
5. THE Translation type SHALL define keys for all UI strings used across LoginScreen, LauncherScreen, TitleBar, and error messages so that no hardcoded strings appear in components.

---

### Requirement 4: Multi-Game Sidebar Navigation

**User Story:** As a player, I want to see all available games in a sidebar, so that I can quickly switch between games in the launcher.

#### Acceptance Criteria

1. THE LauncherScreen SHALL render a sidebar listing all Games returned by the GameManager.
2. WHEN the user clicks a Game icon in the sidebar, THE LauncherScreen SHALL update the main content area to display that Game's banner, description, and action button.
3. THE LauncherScreen SHALL visually highlight the currently selected Game in the sidebar using the Game's accent colour.
4. THE LauncherScreen SHALL display each Game's icon or abbreviated name in the sidebar.
5. WHILE no Game is selected, THE LauncherScreen SHALL default to selecting the first Game in the list.

---

### Requirement 5: Game Banner and Metadata Display

**User Story:** As a player, I want to see a game's banner, description, and server info, so that I know what I'm about to launch.

#### Acceptance Criteria

1. THE LauncherScreen SHALL display the selected Game's banner image as a full-width hero section.
2. THE LauncherScreen SHALL display the selected Game's name, genre tag, and short description overlaid on or below the banner.
3. THE LauncherScreen SHALL display the selected Game's current version string.
4. THE LauncherScreen SHALL display the server name and a real-time ping value in milliseconds in the footer area.
5. WHEN the ping value exceeds 150ms, THE LauncherScreen SHALL render the ping indicator in a warning colour (yellow).
6. WHEN the ping value exceeds 300ms, THE LauncherScreen SHALL render the ping indicator in a danger colour (red).
7. WHEN the ping value is 150ms or below, THE LauncherScreen SHALL render the ping indicator in a success colour (green).

---

### Requirement 6: Game Installation

**User Story:** As a player, I want to install a game from the launcher, so that I can play it without leaving the application.

#### Acceptance Criteria

1. WHEN the selected Game has `GameStatus` of `not_installed`, THE LauncherScreen SHALL display an "Install" button.
2. WHEN the user clicks the Install button, THE GameManager SHALL invoke the DownloadManager to begin downloading game files and transition the Game's status to `downloading`.
3. WHILE a Game's status is `downloading`, THE LauncherScreen SHALL display a progress bar showing the percentage of bytes downloaded out of total bytes.
4. WHILE a Game's status is `downloading`, THE LauncherScreen SHALL display the current download speed in MB/s.
5. WHEN the DownloadManager finishes downloading all files, THE GameManager SHALL verify file integrity using checksums and transition the Game's status to `patching`.
6. WHEN the GameManager finishes patching, THE GameManager SHALL transition the Game's status to `ready`.
7. IF the DownloadManager encounters a network error during download, THEN THE LauncherScreen SHALL display the `errors.network` localised error message and offer a "Retry" button.
8. IF the DownloadManager detects insufficient disk space before starting, THEN THE LauncherScreen SHALL display the `errors.diskSpace` localised error message.

---

### Requirement 7: Game Update

**User Story:** As a player, I want the launcher to detect and apply game updates automatically, so that I always play the latest version.

#### Acceptance Criteria

1. WHEN the Launcher starts and a User is authenticated, THE GameManager SHALL check the remote version manifest for each installed Game.
2. WHEN the remote version for a Game is newer than the locally installed version, THE GameManager SHALL transition that Game's status to `not_installed` (triggering the install/update flow) and display an "Update Available" badge on the Game's sidebar icon.
3. WHEN the user clicks the update action for a Game, THE GameManager SHALL invoke the DownloadManager to download only the changed files (delta update).
4. IF the version manifest check fails due to a network error, THEN THE GameManager SHALL retain the last known local version and display a warning indicator.

---

### Requirement 8: Game Launch

**User Story:** As a player, I want to launch a game directly from the launcher, so that I can start playing with one click.

#### Acceptance Criteria

1. WHEN the selected Game has `GameStatus` of `ready`, THE LauncherScreen SHALL display a "Play" button.
2. WHEN the user clicks the Play button, THE GameManager SHALL invoke the Tauri shell command to start the game executable and transition the Game's status to `launching`.
3. WHILE a Game's status is `launching`, THE LauncherScreen SHALL disable the Play button and display a loading indicator.
4. WHEN the game process starts successfully, THE GameManager SHALL transition the Game's status back to `ready`.
5. IF the game executable is not found at the expected path, THEN THE LauncherScreen SHALL display the `errors.fileNotFound` localised error message.

---

### Requirement 9: News Feed

**User Story:** As a player, I want to see the latest news and patch notes inside the launcher, so that I stay informed without opening a browser.

#### Acceptance Criteria

1. THE LauncherScreen SHALL display a news feed section containing a list of NewsItems fetched from a remote endpoint.
2. WHEN the Launcher loads the LauncherScreen, THE LauncherScreen SHALL fetch the latest NewsItems from the configured news endpoint.
3. WHILE NewsItems are being fetched, THE LauncherScreen SHALL display a loading skeleton in place of the news cards.
4. IF the news fetch fails, THEN THE LauncherScreen SHALL display the `errors.network` localised error message in the news section.
5. THE LauncherScreen SHALL display each NewsItem with a thumbnail image, title, and publication date.
6. WHEN the user clicks a NewsItem, THE Launcher SHALL open the full article URL in the system browser using `@tauri-apps/plugin-opener`.

---

### Requirement 10: Session Persistence and Logout

**User Story:** As a player, I want my session to persist between launcher restarts, so that I don't have to log in every time.

#### Acceptance Criteria

1. WHEN the Launcher starts, THE AuthService SHALL read the stored session token from `@tauri-apps/plugin-store` and validate it against the backend.
2. WHEN the stored session token is valid, THE Launcher SHALL skip the LoginScreen and navigate directly to the LauncherScreen.
3. WHEN the stored session token is expired or invalid, THE Launcher SHALL clear the token from `@tauri-apps/plugin-store` and display the LoginScreen.
4. WHEN the user clicks the Logout button in the LauncherScreen sidebar, THE AuthService SHALL clear the session token from `@tauri-apps/plugin-store` and THE Launcher SHALL navigate back to the LoginScreen.

---

### Requirement 11: Settings Panel

**User Story:** As a player, I want to configure launcher preferences, so that I can customise my experience.

#### Acceptance Criteria

1. WHEN the user clicks the Settings button in the sidebar, THE LauncherScreen SHALL display a Settings panel.
2. THE Settings panel SHALL allow the user to change the UI language between `en` and `vi`.
3. THE Settings panel SHALL allow the user to set a custom game installation directory path.
4. WHEN the user saves settings, THE Launcher SHALL persist all settings to `@tauri-apps/plugin-store`.
5. WHEN the user changes the installation directory, THE GameManager SHALL use the new path for all subsequent installs.
