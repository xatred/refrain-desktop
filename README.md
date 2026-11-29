# refrain

A lightweight, modern, ad-free desktop music streaming player with syllable-synchronized lyrics, built-in equalizer, floating miniplayer overlay, and personal GitHub Gist sync.

[![License: GPL-3.0](https://img.shields.io/badge/License-GPL--3.0-blue.svg?style=flat-square)](./LICENSE)
[![Platforms](https://img.shields.io/badge/Platforms-Windows%20%7C%20Linux%20%7C%20macOS-2ec4b6?style=flat-square)](#installation)
[![Release](https://img.shields.io/github/v/release/xatred/refrain-desktop?style=flat-square&color=7a4dff)](https://github.com/xatred/refrain-desktop/releases/latest)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square)](https://react.dev/)
[![Electron](https://img.shields.io/badge/Electron-44.x-47848F?style=flat-square)](https://www.electronjs.org/)

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Installation](#installation)
  - [Windows](#windows)
  - [Linux](#linux)
  - [macOS](#macos)
- [Building from Source](#building-from-source)
  - [Prerequisites](#prerequisites)
  - [Step-by-Step Build Guide](#step-by-step-build-guide)
  - [Production Packaging](#production-packaging)
- [Cloud Synchronization](#cloud-synchronization)
- [Privacy & Security](#privacy--security)
- [License](#license)

---

## Overview

![refrain preview](./.github/assets/preview.jpg)

refrain is an open-source desktop music player built for fast, distraction-free listening with complete respect for user privacy. It offers ad-free online music streaming, synchronized karaoke lyrics, local audio file playback, a 10-band equalizer with pitch/tempo controls, customizable global shortcuts, and a floating miniplayer overlay wrapped in an uncluttered desktop interface (with English and Russian localization).

The application follows a local-first design: no proprietary refrain accounts are required, no usage telemetry is collected, and your library remains on your machine unless you choose to sync it to your own secret GitHub Gist.

---

## Key Features

- **Ad-Free Music Streaming**: Instant search and playback across tracks, albums, and artist discographies without subscriptions or intrusive ads.
- **Synchronized Lyrics**: Real-time syllable-by-syllable and line-by-line synchronized lyrics powered by [LRCLIB](https://lrclib.net/) and additional fallback lyric sources, plus embedded ID3/local lyrics support and per-track timing offset adjustment.
- **Audio Controls & Equalizer**: 10-band graphic equalizer (`32 Hz – 16 kHz`) with built-in and custom presets, independent pitch shifting, and tempo scaling.
- **Local Audio Support**: Import and play local audio files (`.mp3`, `.flac`, `.m4a`, `.aac`, `.ogg`, `.opus`, `.wav`, `.webm`) with automatic caching for offline playback.
- **Floating Miniplayer & Shortcuts**: Compact always-on-top miniplayer overlay (including native Windows 11 snap-to-top preview) and customizable global/in-app keyboard shortcuts.
- **Personal Cloud Sync & JSON Backup**: Back up and restore your liked tracks, playlists, albums, artists, and equalizer presets via a secret GitHub Gist (`Merge` / `Replace` restore modes and auto-sync) or offline JSON export/import.
- **Discord Rich Presence**: Live activity status showing the current track, artist, artwork, and playback progress (including Linux `arRPC` support).
- **Privacy by Default**: No telemetry collectors, no crash-report uploads, and OS-encrypted local token storage via Electron `safeStorage`.

---

## Installation

Pre-built packages (with `SHA256SUMS.txt` checksums) for Windows, Linux, and macOS are available on the [Releases](https://github.com/xatred/refrain-desktop/releases/latest) page.

### Windows

1. Download `refrain-Setup-<version>.exe` from the [Releases](https://github.com/xatred/refrain-desktop/releases/latest) page.
2. Run the NSIS installer to install refrain and create desktop / Start Menu shortcuts.
3. If Windows SmartScreen displays a warning, click **More info** → **Run anyway** (typical for unsigned open-source desktop builds).

### Linux

Choose either the portable AppImage or the `.deb` package:

#### Option 1: AppImage (Portable / Standalone)

1. Download `refrain-<version>.AppImage` from [Releases](https://github.com/xatred/refrain-desktop/releases/latest).
2. Make it executable:
   ```bash
   chmod +x refrain-*.AppImage
   ```
3. Run it directly:
   ```bash
   ./refrain-*.AppImage
   ```

#### Option 2: Debian / Ubuntu (`.deb`)

1. Download `refrain_<version>_amd64.deb` from [Releases](https://github.com/xatred/refrain-desktop/releases/latest).
2. Install via `apt` (or `dpkg`):
   ```bash
   sudo apt install ./refrain_*_amd64.deb
   ```
3. Launch `refrain` from your application menu or run `refrain` in a terminal.

### macOS

1. Download `refrain-<version>-arm64.dmg` (Apple Silicon) or `refrain-<version>-x64.dmg` (Intel) — or the corresponding `.zip` archive — from [Releases](https://github.com/xatred/refrain-desktop/releases/latest).
2. Open the `.dmg` and drag **refrain** into your **Applications** folder.
3. If macOS Gatekeeper blocks an unsigned build on first launch, right-click the app in Applications and select **Open** (or allow it in **System Settings → Privacy & Security**).

---

## Building from Source

### Prerequisites

- **Node.js**: Version `20.x` or `22.x LTS` (CI builds use Node `22`) ([Download](https://nodejs.org/))
- **pnpm**: Version `10.x` (or `9.x+`)
  ```bash
  corepack enable
  corepack prepare pnpm@10 --activate
  ```
- **Git** ([Download](https://git-scm.com/))
- **C/C++ Build Tools** _(optional on local machines)_:
  - On Windows: Visual Studio Build Tools with the **Desktop development with C++** workload (used by `pnpm electron:build:win` to compile the native Windows 11 snap-preview add-on in `native/snap-preview`; if absent locally, the build warns and falls back to the plain preview).
  - On Linux: `build-essential` (Debian/Ubuntu) or `base-devel` (Arch).

### Step-by-Step Build Guide

1. **Clone the repository**:

   ```bash
   git clone https://github.com/xatred/refrain-desktop.git
   cd refrain-desktop
   ```

2. **Install dependencies**:

   ```bash
   pnpm install
   ```

3. **Start the development server**:
   Starts the Vite dev server with HMR and launches the Electron app:

   ```bash
   pnpm dev
   ```

4. **Run checks and tests**:
   ```bash
   # Full CI check (lint, Prettier format check, TypeScript/Vite build, Vitest suite)
   pnpm check

   # Individual commands
   pnpm lint
   pnpm format:check
   pnpm build
   pnpm test
   ```

### Production Packaging

```bash
# Package for the current OS
pnpm electron:build

# Windows NSIS installer (.exe) + native snap-preview add-on
pnpm electron:build:win

# Linux packages (.AppImage and .deb)
pnpm electron:build:linux

# macOS packages (.dmg and .zip for x64 & arm64)
pnpm electron:build:mac
```

Packaged artifacts are written to the `release/` directory.

---

## Cloud Synchronization

refrain does not require creating a refrain account or storing library data on proprietary servers. Backup and restore work through your own GitHub account using a secret GitHub Gist (`refrain-backup.json`) or local JSON files:

1. In GitHub, go to **Settings → Developer settings → Personal access tokens** and create either:
   - a **Classic token** with the `gist` scope, or
   - a **Fine-grained token** with **Gists (Read and write)** permission.
2. Open refrain, go to **Settings → GitHub Sync** (or configure it during the initial setup wizard), paste your token, and click **Connect**.
3. Click **Upload to GitHub** (or enable **Auto-sync** to upload changes automatically 12 seconds after edits) to back up your tracks, playlists, albums, artists, and equalizer presets to a secret Gist.
4. On another device or after reinstalling, connect the same token and click **Restore**, choosing **Merge** (add missing items) or **Replace** (overwrite local snapshot).
5. Alternatively, use **Export** / **Import** in the same tab to save and load a local JSON backup offline.

---

## Privacy & Security

- **Zero Telemetry**: Telemetry hooks in the codebase are inactive (`enabled: false`), and the app sends no analytics or crash reports.
- **Direct Requests**: Streaming, lyrics lookups, and GitHub Gist sync requests go directly from your client to their respective endpoints without routing through a refrain proxy server.
- **Local Token Protection**: Your GitHub token and session data are encrypted locally via the OS credential store (Electron `safeStorage`) when supported by the system. See [SECURITY.md](./SECURITY.md) for vulnerability reporting.

---

## License

This project is open-source software licensed under the **GNU General Public License v3.0 (GPL-3.0)**. See [LICENSE](./LICENSE) for full details.
