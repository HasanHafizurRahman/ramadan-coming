# Ramadan Coming

A **lightweight, interactive WebGL 2 riverside village** set in Bangladesh — originally paired with a 93-second dialogue-free miniature film.

Lights come on around a pond before Fajr. A pot of rice steams on the veranda as a family gathers for sehri. At sunset, a boy saves his father a place at iftar and listens for his boat.

**Live demo:** [https://hasanhafizurrahman.github.io/ramadan-coming/](https://hasanhafizurrahman.github.io/ramadan-coming/)

| Mode | Graphics Default | Quality Options | Size (`dist/`) | Deployment |
|---|---|---|---|---|
| Interactive WebGL 2 + static fallback | **High** (Original) | High · Medium · Low | ~42.8 MB *(no video)* | GitHub Pages CI/CD |

Both the film and the explorable village share the **same geometry, shaders, and animation clock**. See [src/story.md](src/story.md) for the full shot list and recording cues.

---

## Contents

- [Quick Start](#quick-start)
- [Film & Story Overview](#film--story-overview)
- [Key Moments & Timestamps](#key-moments--timestamps)
- [Controls & Modes](#controls--modes)
- [Repository Map](#repository-map)
- [Editing a Shot & Timing](#editing-a-shot--timing)
- [Rebuild the Master](#rebuild-the-master)
- [Soundscape & Verification](#soundscape--verification)
- [Technical Craft (Phase 15)](#technical-craft-phase-15)
- [Set, Wardrobe & World](#set-wardrobe--world)
- [Publishing](#publishing)
- [References & Licenses](#references--licenses)

---

## Quick Start

No build step, package manager, or external service is required to watch the film or explore the village. Run the local server from the project root using Python 3:

```sh
python3 serve.py
```

On Windows, you can also use:

```sh
py serve.py
```

Then open [http://127.0.0.1:8000/](http://127.0.0.1:8000/).

| Flag | Purpose |
|---|---|
| `--port 8001` | Serve on a custom port |
| `--no-browser` | Print the URL without opening a browser |

Stop the server with `Ctrl+C`. You can also play `dist/film.mp4` directly in any video player.

---

## Film & Story Overview

The opening is a single continuous moving shot: the camera descends from the crescent moon and stars, follows the first lights to the pond, stays wide enough to frame the family on the veranda, climbs along the steps and water toward the minaret, and returns to the same house in daylight. A turn over the roof reveals how the jetty aligns with the mosque. The boat approaches to the left of the landing as the boy and his father wave, and the camera eases back toward the edge of the miniature island. The **first cut arrives at 32 seconds**.

Visual threads tie dawn and dusk together:
- The **boatman** wears a red checked *gamcha*; his **son** wears golden yellow / ochre.
- The **turquoise enamel cup** appears at sehri, waits at the empty place at iftar, and is drawn close once the father returns.
- Just before iftar, the cyclist stops, the cook lowers his skimmer, and the last wind moves through the paddy before the closing pullback reveals the whole island under the title.

---

## Key Moments & Timestamps

The **film clock** starts at `0.00s`. The **village clock** starts at `5.00s` and stops at `98.00s`. Add **5 seconds** to any film timestamp when working with camera rails, renderer commands, chapter markers, sound mixing, or performance cues.

| Film Time | Event |
|---|---|
| `00:00.00` | Nasheed begins from its quiet lead-in (first `1.56s` has no added effects) |
| `00:06.00` | Rice pot lid lifts on the veranda |
| `00:07.43` | Father takes a bite |
| `00:09.02` | Child takes a bite |
| `00:10.25` | Turquoise cup visible at sehri |
| `00:10.54` | Mother takes a bite |
| `00:11.48` | Enamel cup resonance (1st) |
| `00:12.07` | Fajr call (azan) begins |
| `00:32.00` | First cut in the film |
| `00:44.62` | Market trays detail shot (`44.625s–46.00s`) |
| `00:50.73` | Gift changes hands in the lane |
| `00:52.83` | Boy sets his father's turquoise cup at the mat (2nd resonance) |
| `00:58.96` | Two boat knocks (`58.96s`, `59.29s`) |
| `01:00.39` | Boy's answering tap on the jetty |
| `01:06.00` | Father and son embrace (`01:06.00–01:07.50`) |
| `01:09.00` | Matching 60 frames showing the same place at the mat now occupied |
| `01:10.00` | Family raises palms for dua (`01:10.00–01:11.50`) |
| `01:14.17` | Silence of ambient effects; nasheed only (`01:14.17–01:16.33`) |
| `01:17.29` | Enamel cup resonance (3rd) |
| `01:19.40` | First date changes hands |
| `01:21.50` | Prayer and final pullback begin |

---

## Controls & Modes

- **Explore 3D** —
  - Drag to orbit
  - Pinch or scroll to zoom
  - Two fingers or `Shift` + drag to pan
  - Double-tap to return to the wide view
  - Choose any of **12 places and moments** (tap again to replay)
  - Four luminous rings in the wide view jump directly to the **veranda**, **pond**, **bazar**, and **jetty**
- **Graphics quality switcher (`High` / `Medium` / `Low`)** — Starts at original **High** quality. If you experience lag or slow loading, switch to **Medium** (balanced) or **Low** (smooth) from the top-bar menu, the loading panel, or the dismissible lag tip. Your choice is saved in `localStorage`.
- **Lantern-lit loading bar** — Streams `island.dat` with live percentage, MB progress, 4 milestones (`Shaders` · `Village` · `Details` · `Lanterns`), and rotating story notes while shaders compile in parallel.
- **Fallback mode** — Devices without WebGL 2 or decompression support receive pre-rendered views with zoom and pan (narrow-screen stills live in `dist/portrait/`).

### Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` | Toggle playback |
| `M` | Toggle sound |
| `F` | Toggle fullscreen |
| `Escape` | Return home |

---

## Repository Map

| Path | Description |
|---|---|
| `dist/` | Publishable web build, bundled player (`miniature.mjs`), shaders, audio loops, orbit stills, and `film.mp4` |
| `dist/view.mjs` | Camera rails, lens widths, bearing/elevation, and `stageTime` clock mapping |
| `dist/rig.mjs` | Skeletal animation and prop gesture targets |
| `dist/performance.mjs` | Gaze, eyelids, brows, jaw, cheeks, and posture cues |
| `dist/tailoring.mjs` | 6-sample cloth inertia and secondary motion history |
| `dist/land.vert` / `dist/land.frag` | World shading, joint bending, garment patterns, and local lighting |
| `dist/sky.frag` / `dist/river.frag` / `dist/post.frag` | Sky glow, stars, crescent, water wakes, steam, fireflies, and motion blur |
| `dist/visibility.mjs` | Frustum culling for background groups in the browser |
| `src/*.hpp` | Procedural C++ miniature geometry (`people`, `sculpt`, `animals`, `botany`, `lights`, `food`, `utensils`, `sehri`, `kitchen`, `handmade`, `life`, `delta`, `details`, `mini`) |
| `src/optics.mjs` | Focus travel, aperture, and shutter sampling |
| `src/sound.py` / `src/mixing.py` / `src/master.py` | Procedural foley, nasheed/azan mixing, loudness targeting, and mastering |
| `src/release` | Build orchestrator for checks, sampling, mixing, rendering, grading, and verification |
| `src/verify.py` / `src/audio-test.py` / `src/lamps-test.py` | Automated picture, cut, audio, and packed-model tests |
| `src/story.md` | Full shot list and recording cues |
| `serve.py` | Zero-dependency local HTTP server with byte-range MP4 seeking |
| `inputs/` | Private supplied recordings *(git-ignored; do not publish)* |

---

## Editing a Shot & Timing

1. Open `dist/view.mjs` and find the rail containing your shot's time interval. Each row specifies time, bearing, elevation, frame width at focus, world target `(x, y, z)`, lens, and phone exploration view. Separate rails represent cuts.
2. Adjust focus travel and aperture in `src/optics.mjs`. At 24 fps, the shutter samples the camera ±10 ms around frame time (clipped to the current shot). `dist/post.frag` uses depth and those two samples for motion blur on export.
3. Rebuild the bundled player and preview a single ungraded frame:

```sh
node src/player-build.mjs
bash src/release sample 62.41
```

This writes `output/sample.png`. Edit the individual modules rather than `dist/miniature.mjs`, which is overwritten by the build. Only a full film render updates `dist/film.mp4`.

> **Clock conversion:** In `dist/view.mjs`, `stageTime` maps village time (`5–98s`) onto the earlier `80s` scene cues so arrival and prayer breathe without changing wind or breathing speed (e.g., `74 → 71.5`, `82.85 → 71.68`, `86.5 → 75`, `98 → 80`). Check timing edits with:
>
> ```sh
> node src/continuity-test.mjs
> node src/motion-test.mjs
> ```

---

## Rebuild the Master

The included baked model is ready for camera or sound edits. The native render was tested on Linux with:
- Bash, GCC, gzip, Mesa (surfaceless EGL + OpenGL ES 3)
- Node 24, Python 3.12
- FFmpeg 7.1 (`ffprobe`, `libx264`, `AAC`, `libwebp`, `drawtext`, `loudnorm`, `ebur128`)
- Embree 4 and OpenMP *(only if rebaking the C++ model)*

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r requirements.txt
bash src/release check
bash src/release sample 62.41
bash src/release all
```

Allow several GB of free space. Outputs:
- **Master:** `output/Ramadan_Coming_Final_Landscape.mp4` (`1280×720`, 24 fps, stereo AAC 256 kbps)
- **Web copy:** `dist/film.mp4` (`960×540`, 24 fps, stereo AAC 160 kbps)

### Common Release Commands

| Task | Command |
|---|---|
| Run with a single worker on a smaller machine | `WORKERS=1 bash src/release all` |
| Resume an interrupted render (unchanged scene/shaders/camera) | `RESUME=1 bash src/release all` |
| Rebake C++ geometry & lighting, then rebuild everything | `REBAKE=1 bash src/release all` |
| Refresh site stills from the cached model | `bash src/release stills` |
| Reuse approved audio on a fresh visual edit | `bash src/keep-mix /path/to/master.mp4 /path/to/site.mp4` |
| Rebuild and test only the stereo mix | `bash src/release mix` |
| Rebuild with isolated voice stems saved locally | `STEMS=1 bash src/release mix` |
| Update audio after a full build without re-rendering frames | `bash src/release remix` |
| Start an audio edit from a downloaded master | `bash src/release remix "/path/to/Ramadan_Coming_Final_Landscape.mp4"` |
| Decode both exports and verify duration, cuts, audio, and site | `bash src/release verify` |

Optional environment overrides: `RELEASE_ROOT` (output directory), `NASHEED_CLIP`, `FAJR_CLIP`, and `TITLE_FONT`.

---

## Soundscape & Verification

- **`src/sound.py`** synthesizes river ripples, birds, insects, props, answering boat taps, enamel cup resonances, and the 8 exploration ambience loops.
- **`src/mixing.py`** starts the nasheed from its beginning, cues the azan, balances kitchen sounds beneath the singing, and checks isolated tracks for gaps or overlaps. There is no continuous wind track.
- **`src/master.py`** measures loudness and applies fixed gain. The 8 exploration loops target **−28.4 LUFS** before player gain and crossfade smoothly across locations; starting the film mutes the exploration mixer.
- **`src/audio-test.py`** compares the opening against the supplied MP3 at its original timestamps and measures both stereo and mono-folded outputs.

### Test Suite

| Test | What it checks |
|---|---|
| `node src/tailoring-test.mjs` | Cloth inertia response and bidirectional seeking |
| `node src/homecoming-test.mjs` | Camera direction, landing overlap, foot placement, hug support, cup contact, and final four cuts |
| `node src/angles-test.mjs` | Non-WebGL fallback across all 600 angles and 24 chapter views |
| `src/lamps-test.py` | Glass materials and switch-on timings in the packed model |
| `src/verify.py` | Full decode of both MP4 exports, cuts, final title, frame count, and stereo channels |
| `bash src/release check` | Runs the complete project check suite |

To verify delivered file integrity before editing:

```sh
sha256sum -c SHA256SUMS.txt
```

---

## Technical Craft (Phase 15)

- **15A · Body movement** — The family braces against the mat while reaching for food; shoulders lead, fingers curl, and the head meets the bite. Footsteps on the jetty have individual landing times. Every pose is a pure function of a single clock value so it scrubs cleanly in either direction.
- **15B · Clothing & village life** — Six samples over the last 330 ms drive inertia and bending on the father's red gamcha, son's panjabi, and mother's shawl while keeping seated folds pinned. Eight extra vectors at the end of each pose are shared between the browser player and native renderer. Supporting villagers run on separate clocks (`23` walkers, `9` stall figures, `25` diners, `30` worshippers).
- **15C · Continuous camera** — Follows the ducks to the steps, lingers over the reading, clears the canopy, and looks downriver with an ~18° bearing shift between the reading and the father's wave, keeping the veranda and landing framed together.
- **15D · The place at the mat** — Tracks the turquoise cup from sehri to the empty spot at `00:52.83` and to the occupied mat from `01:09.00`. The final `6.25s` give the father time to draw the cup close, acknowledge his son, and accept the date.
- **15E · Quiet soundscape** — Minimal, isolated foley layered beneath the supplied nasheed, with distinct wooden knocks (`00:58.96`, `00:59.29`, `01:00.39`) and resonant enamel contacts (`00:11.48`, `00:52.83`, `01:17.29`).
- **15F · Light & surfaces** — Distinct material highlights for pan, glass, jilapi, dates, fish, rice, cotton, satin, wood grain, and earthen contact shadows. Soft lantern halos use two warm bloom sizes; steam thins as it rises, and fireflies pulse at dusk.

---

## Set, Wardrobe & World

- **People (`src/people.hpp`, `src/sculpt.hpp`)** — Stylized miniature proportions with continuous ring-derived normals on soft forms and face normals on hard architecture. Adults and children use distinct rigs, joint-blended elbows, fitted shawls, stitched prayer caps, and rest-pose garment UVs that prevent pattern swimming.
- **Animals (`src/animals.hpp`)** — Adult duck, downy ducklings, kitchen cat, and village dog with waterline offsets, distance-driven strides, and fur/down anchored directly to the resting mesh.
- **Food & utensils (`src/food.hpp`, `src/utensils.hpp`, `src/sehri.hpp`, `src/kitchen.hpp`)** — Jilapi coils, crimped singara, crisp piyaju, dates, chickpeas, coriander, rice, fish in jhol, dal, bhorta, halved egg, cucumber, and enamel settings with curved rims.
- **Lamps (`src/lights.hpp`)** — `hilal` (crescent), `tara` (folded star), and `misbah` (six-sided lantern), placed via `festoon` around the pond, mosque, lane, and river. Fixed diffuse scenery is quantized to 64 intensity levels to keep the compressed model under 25 MB.
- **Botany & village detail (`src/botany.hpp`, `src/details.hpp`, `src/handmade.hpp`, `src/life.hpp`, `src/delta.hpp`)** — Wind-animated paddy, bank grass, reeds, lily pads, duck wakes, sandals, laundry, awnings, earthen stove, citrus, and bicycle.

---

## Publishing & CI/CD

This repository deploys `dist/` automatically to **GitHub Pages** via [deploy-pages.yml](.github/workflows/deploy-pages.yml) on every push to `main` (and supports manual runs via `workflow_dispatch`):

1. **CI checks** — Verifies `dist/miniature.mjs` matches `src/player-build.mjs --check`, runs `node src/visibility-test.mjs`, and checks required assets (`dist/index.html`, `dist/miniature.mjs`, `dist/island.dat`, `dist/.nojekyll`).
2. **CD deploy** — Uploads `dist/` as a Pages artifact and publishes it to `https://hasanhafizurrahman.github.io/ramadan-coming/`.

> **One-time setup:** In GitHub, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.

- **Publish only the contents of `dist/`**, preserving relative paths.
- Keep `inputs/` private — the web player uses only the eight environmental loops.
- Before shipping a new visual cut, bump the matching `?v=` query strings in `dist/index.html` together so returning viewers receive synchronized assets and orbit images.

---

## References & Licenses

- Typography licenses for **Cormorant Garamond** and **Manrope** are included in `dist/cormorant-garamond-OFL.txt` and `dist/manrope-OFL.txt`.
- Visual and technical references (no runtime dependencies):
  - [GLSL studies](https://github.com/gokayfem/glsl-studies)
  - [Cinematic scene guide](https://github.com/michaelheina/threejs-cinematic-skill-for-agents)
  - [animaJS](https://github.com/maxliebscher/animaJS)
