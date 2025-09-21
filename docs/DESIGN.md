# DESIGN

This document describes the visual and interaction design for the Spotify Tablet Player.

## Visual Language

- Aesthetic: premium, minimal, futuristic “Batmobile” vibe
- Colors (Dark Neon):
  - Background: `#0b0f12`
  - Surface: `#12171c`
  - Accent: `#00ffd1`, `#35a7ff`
  - Caution/Error: `#ff3b30`
- Stealth theme: darker, desaturated variant with softer accent tones
- Typography: System UI font stack; large, legible type with generous spacing
- Effects: subtle glass/metal with blur and neon glow accents
- Animations: transform/opacity only, respect `prefers-reduced-motion`

## Components

- Status bar: time, connection status, device indicator, battery placeholder
- Track Card: album art (with glow), title, artists, explicit badge, album name
- Transport: large circular play/pause, previous, next
- Seekbar: thick line with gradient fill and large thumb
- Volume: wide slider with animated fill
- Secondary controls: shuffle, repeat (placeholder), like/save, device selector
- Toasts: bottom-right transient notifications

## Layout (Landscape-first)

- Grid: 
  - Left: album art and metadata
  - Right: seekbar, transport, volume, secondary controls
- Min touch target: 48dp
- Orientation: prompt users in portrait to rotate

## Theme Tokens

Defined in `styles/variables.css` via CSS variables:
- Colors: `--bg`, `--surface`, `--text`, `--accent`, etc.
- Radii, spacing, shadows, blur
- Component sizes (buttons, knob, sliders)

## Accessibility

- High contrast colors; avoid low contrast text on surfaces
- ARIA roles and labels on interactive elements
- Focus-visible outlines with themed glow
- Keyboard fallback: tab navigation, button activation via Enter/Space
