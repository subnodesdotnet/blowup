# BLOWUP-9 — Desktop app (Mac, Windows, Linux)

**Status:** In Review
**Created:** 2026-12-05

## What
The same BlowUp, as an installable desktop app that works with no internet.
Pilot for moving the studio's client-side web apps to desktop.

## How
- Tauri 2 wraps the existing Vite build (`src-tauri/`). No app code changed.
- `npm run tauri build` builds the app on this machine (`src-tauri/target/release/bundle/`).
- Window is built in `src-tauri/src/lib.rs` so it can take a download handler:
  without one, the webview drops jsPDF's `save()`. Files go to ~/Downloads.
- `vite.config.js` drops the analytics script when the Tauri CLI builds
  (`TAURI_ENV_PLATFORM` is set). The web build keeps it.
- `.github/workflows/desktop.yml`: push a tag `desktop-v*` → draft release with
  Mac (Apple Silicon + Intel), Windows and Linux installers.

## Acceptance
- [x] Mac app builds and opens (8.9 MB app, 3.6 MB dmg)
- [x] Web build still contains the tracker; desktop build does not
- [x] "Download PDF" in the Mac app writes a PDF to ~/Downloads (owner tested 2026-12-05)
- [x] Windows + Linux installers build in GitHub Actions (desktop-v1.0.1, draft release)
- [x] App works with Wi-Fi off (owner tested 2026-12-05)

## Known limits
- Not code-signed. macOS says "unidentified developer" (right-click → Open);
  Windows SmartScreen warns. Signing needs an Apple Developer account ($99/yr)
  and a Windows certificate — add only if the app goes to other people.
- Default Tauri icon. Replace with `npx tauri icon <1024px png>`.
