# Spotify Tablet Player

A modular, Single-DIN style Spotify player for low-end Android tablets. Designed as a static PWA with a clean, high-contrast “Batmobile” aesthetic, glove-friendly controls, and minimal dependencies.

- Hosting: GitHub Pages at [belisario-afk.github.io/-spotify-tablet-player](https://belisario-afk.github.io/-spotify-tablet-player/)
- Repo: [belisario-afk/-spotify-tablet-player](https://github.com/belisario-afk/-spotify-tablet-player)
- No backend. 100% static assets.

## Features (MVP)

- Spotify Web Playback SDK in-browser playback (Premium required)
- Implicit Grant OAuth flow (sessionStorage by default; optional localStorage)
- Player controls: play/pause, previous/next, seek, elapsed/remaining
- Volume control with large touch slider
- Track metadata, album art, explicit badge, like/save (via Web API)
- Device indicator and transfer (if permitted)
- Two themes: Dark Neon, Stealth
- Landscape-first layout, big touch targets
- Installable PWA, offline-aware UI
- Accessible: ARIA roles, focus states, color contrast

## Prerequisites

- Spotify account with Premium (required by the Web Playback SDK)
- Spotify Application Client ID: 927fda6918514f96903e828fcd6bb576
- Registered Redirect URIs in Spotify Dashboard:
  - https://belisario-afk.github.io/-spotify-tablet-player/
  - https://belisario-afk.github.io/-spotify-tablet-player/callback

Scopes used:
```
streaming user-read-email user-read-private user-modify-playback-state user-read-playback-state user-library-read user-library-modify
```

## Authentication

This is a pure static SPA. The default flow is Implicit Grant:

1. User taps “Tap to Start”
2. If no token, user is prompted to “Sign in with Spotify”
3. Redirect to Spotify authorization, then back to `/callback`
4. The callback page stores the access token in `sessionStorage` and redirects to `#/player`
5. On expiry, the app prompts to re-authenticate

Optional (experimental): Authorization Code with PKCE is included but not enabled by default due to potential CORS limitations in browsers for client-side token exchange.

Security notes:
- No client secret is used or stored
- Tokens are stored in `sessionStorage` by default; localStorage is opt-in (less secure)
- Tokens are not placed in query params; only URL hash is used for implicit grant

## Local testing

For local file testing, paths are fixed to the base path `/-spotify-tablet-player/`. To run locally:

- Serve via a local web server at http://localhost:PORT/-spotify-tablet-player/
- Set an additional Redirect URI in Spotify Dashboard for local testing, e.g.:
  - http://localhost:5173/-spotify-tablet-player/callback

Then update `CONFIG.redirectUri` at runtime or serve using the production redirect (recommended: test with GitHub Pages).

## Deployment (GitHub Pages)

- Push the repository to `main`
- Enable GitHub Pages in Repo Settings: Deploy from Branch `main`, folder `/ (root)`
- App is available under: `https://belisario-afk.github.io/-spotify-tablet-player/`

Ensure:
- `index.html` has `<base href="/-spotify-tablet-player/">`
- `public/manifest.webmanifest` `start_url` and `scope` point to `/-spotify-tablet-player/`
- Service worker scope is registered as `/-spotify-tablet-player/`

## Known limitations

- Spotify Premium required for playback
- Mobile browser autoplay policies require user interaction (“Tap to Start”)
- If Spotify SDK fails to load due to network, the app retries and shows a friendly message
- Some browsers require PNG icons for PWA installation; placeholder PNGs are included

## Troubleshooting

- Premium error: You will see a prompt if your account is not Premium
- No active device: The app transfers playback to the Web Playback SDK device; if blocked, use the device selector
- Token expired: The app will prompt to sign in again
- Offline: Offline overlay shows with a retry button
- SDK load failure: The app retries with backoff and shows a toast

## Scripts

No build step required. Vanilla ES modules and CSS. Use any static file server for local testing.

## License

MIT. See [LICENSE](LICENSE).