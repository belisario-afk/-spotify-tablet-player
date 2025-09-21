# ROADMAP

## Near-term
- Library/Queue screen (read-only)
- Better device switcher with icons and active state
- Shuffle/Repeat control via Web API
- Improved seek: drag preview and haptics (where supported)
- Optional visualizer module (lazy-loaded)

## Performance
- Code splitting via dynamic imports for settings/about screens
- Preconnect to Spotify APIs after auth

## Accessibility
- Keyboard shortcuts for transport
- Live region for track change announcements

## PWA
- Proper generated PNG icons at multiple sizes (replace placeholders)
- In-app “Add to Home Screen” guidance banner

## Telemetry
- Pluggable analytics interface (disabled by default)
- Error reporting toggle in settings

## Reliability
- Robust retry and backoff for SDK load
- More explicit network banners and reconnection logic