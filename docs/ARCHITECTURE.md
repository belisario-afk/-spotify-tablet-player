# ARCHITECTURE

A lightweight, modular ES modules SPA optimized for GitHub Pages hosting under a subpath.

## Structure

- `index.html`: shell with overlays and router outlet
- `callback.html`: handles Implicit Grant token storage and redirects
- `public/manifest.webmanifest`: PWA manifest (scoped to `/-spotify-tablet-player/`)
- `public/service-worker.js`: offline caching for static assets
- `assets/`: icons and images
- `src/`
  - `app.js`: bootstraps router, overlays, Spotify SDK load gate
  - `auth/`: implicit grant, token storage, optional PKCE
  - `player/`: Spotify SDK wrapper, API helpers, controls, metadata
  - `ui/`: screens and components
  - `state/`: simple evented store
  - `utils/`: DOM helpers, time formatting, throttle, logger
  - `styles/`: CSS variables, base, components, screens

## Routing

- Hash-based SPA routes:
  - `#/player` (default)
  - `#/settings`
  - `#/about`

## Data Flow

ASCII diagram:

```
[UI Screens/Components] <--> [Store] <--> [Player SDK Wrapper] <--> [Spotify SDK]
                                     \
                                      \--> [Spotify Web API] (devices, saved tracks, transfer)
```

- Store: minimal pub/sub state container for cross-module updates
- UI pulls data via player controls and metadata helpers, updates on intervals and events

## Spotify SDK Lifecycle

1. User taps “Tap to Start” overlay
2. `loadSpotifySDK()` injects `https://sdk.scdn.co/spotify-player.js`
3. If no token, prompt user to sign in via Implicit Grant
4. `initPlayer()` creates `Spotify.Player` with token callback
5. On `ready`, capture `device_id`, call `activateElement()`, `transferPlaybackToThisDevice()`, and `connect()`
6. Periodic polling for state updates; UI updates seekbar and metadata
7. Account error -> show Premium required overlay

## Performance

- No heavyweight frameworks
- Lazy initialize SDK only after user gesture
- Small modules; CSS-only animations; throttle updates
- Images: SVG placeholders; album art loaded from Spotify CDN with `loading="lazy"`

## PWA/Offline

- Service worker caches shell and core assets
- Spotify endpoints are never cached nor intercepted
- Navigation fallback to `index.html` to show offline screen inside SPA
