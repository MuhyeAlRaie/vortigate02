# VORTIGATE — Cinematic Brand Reveal

A 30-second brand film for VORTIGATE, built with code: **Remotion** (React video),
**Three.js / React Three Fiber** (3D scenes), **GSAP easing**, **HTML Canvas**
(particles and light) and **FFmpeg** (final encode).

| Spec | Value |
|---|---|
| Duration | 30 s (900 frames) |
| Resolution | 1920 × 1080, 16:9 |
| Frame rate | 30 fps |
| Format | MP4 · H.264 (yuv420p, CRF 16) · AAC 320 kbps |
| Audio | Original synthesised soundtrack, 120 BPM, every cut lands on a beat |

## Scenes

| # | Time | Scene | File |
|---|---|---|---|
| 01 | 0–5 s | Digital Awakening: particles, light lines, plexus, wireframe geometry, forward camera | `src/scenes/Scene01.jsx` |
| 02 | 5–11 s | Connected Innovation: interlaced 3D structure inspired by the symbol, lattice, particles, light shafts | `src/scenes/Scene02.jsx` |
| 03 | 11–19 s | Beyond Reality: Immersive Worlds → Architectural Visualization → Interactive Technology | `src/scenes/Scene03.jsx` + `src/scenes/scene03/*` |
| 04 | 19–26 s | Logo Formation: ribbons form the circular structure; symbol resolves on the beat at 22.0 s; wordmark reveal | `src/scenes/Scene04.jsx` |
| 05 | 26–30 s | Brand Statement: slogan, services, website, glow, fade-out | `src/scenes/Scene05.jsx` |

## Project layout

```
vortigate-brand-film/
  public/assets/
    vortigate-logo.png            official logo, transparent background (used in the film)
    vortigate-logo-original.jpeg  the logo exactly as supplied
    soundtrack.wav                generated soundtrack
  src/
    index.js        registers the Remotion root
    Root.jsx        compositions: full film + each scene on its own
    Video.jsx       the five scenes in sequence + audio
    config.js       ← text, colours, logo settings
    timeline.json   ← scene durations (frames)
    utils.js        GSAP easing, seeded random, colour helpers
    components/     Logo, SceneFrame (grain/vignette), CanvasLayer, ThreeStage, three-kit, Halo
    scenes/         Scene01.jsx … Scene05.jsx
  scripts/
    render.sh               render scenes → join → add soundtrack
    generate_soundtrack.py  re-creates the soundtrack from timeline.json
  out/vortigate-brand-film.mp4
```

## Run it

Requirements: Node.js 18+ and FFmpeg. For the soundtrack script: Python 3 with `numpy` and `scipy`.

```bash
npm install
npm start                 # Remotion Studio: preview and scrub every scene
npm run render            # one-step render of the full film with audio
./scripts/render.sh       # scene-by-scene render (resumable), joined with FFmpeg
```

Remotion downloads its own headless Chrome on first render. To use another browser binary:
`BROWSER=/path/to/chrome-headless-shell ./scripts/render.sh` (or `--browser-executable=...`).
Use a **chrome-headless-shell** build: full desktop Chrome builds can capture some WebGL frames
as garbled tiles.

The 3D scenes render through SwiftShader (`remotion.config.js`, `setChromiumOpenGlRenderer('swangle')`)
so output is identical on any machine. On a computer with a good GPU you can switch to `'angle'` for speed.

## Customising

### Change the logo
Replace `public/assets/vortigate-logo.png` with a **transparent PNG** of the new logo
(keep the same file name, or change `BRAND.logo` in `src/config.js`).
The film animates the symbol and the wordmark separately by cropping the same image, so update
these values in `src/config.js` to match the new file (fractions of the image size):

- `logoAspect`: width ÷ height of the image
- `wordmarkStart`: the row (0–1) where the wordmark starts, below the symbol
- `emblem`: centre (`cx`, `cy`) and `diameter` of the symbol
- `contentTop` / `contentBottom`: first and last rows that contain artwork

The original wordmark is dark navy, designed for light backgrounds. Because the film is dark, it is shown
reversed in white (same letterforms, only the fill colour changes). Set `wordmarkOnDark: 'original'`
to keep the navy colour.

### Change text
All on-screen text is in `BRAND` in `src/config.js`: `sloganLine1`, `sloganLine2`, `services`, `website`.
Interface labels in the Interactive Technology shot are in `src/scenes/scene03/InteractiveTech.jsx`.

### Change colours
Edit `COLORS` (and `BRAND_GRADIENT`) in `src/config.js`. A few 3D materials (architecture stone, glass,
sky) use their own realistic tones in `src/scenes/scene03/Architecture.jsx`.

### Change duration
Edit the `duration` (in frames, 30 = 1 second) of any scene in `src/timeline.json`.
All animation inside a scene is timed as a fraction of the scene's length, so it stretches or shrinks
with it. Then regenerate the music so the cuts stay on the beat:

```bash
npm run soundtrack
```

Two timing points are set in frames: the logo impact (`K` in `Scene04.jsx`, frame 90 of Scene 04 = the
downbeat at 22.0 s) and the matching `IMPACT` in `scripts/generate_soundtrack.py`. Change both together.
For tight music sync, keep scene lengths multiples of 15 frames (half a beat at 120 BPM).

### Change the music
Replace `public/assets/soundtrack.wav` with your own track (30 s), or edit the composition in
`scripts/generate_soundtrack.py` (chords, tempo, risers, impact).
