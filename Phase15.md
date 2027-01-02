# Ramadan Coming

A 93-second, dialogue-free miniature film set in Bangladesh. Lights come on around a pond before Fajr. A pot of rice steams on the veranda as a family gathers for sehri. At sunset a boy saves his father a place at iftar and listens for his boat.

The final version has one landscape cut with 20 shots and 2,232 frames. The film and the explorable riverside village use the same geometry and animation clock. See [the shot list and recording cues](src/story.md).

The opening is a single moving shot. The camera comes down from the crescent and stars, follows the first lights to the pond, and stays wide enough to see everyone on the veranda. Follow the steps and the water as the camera rises towards the minaret, then returns to the same house in daylight. A turn over the roof shows where the jetty sits in relation to the mosque. The boat stays to the left of the landing as the boy and his father wave. The camera eases back towards the edge of the model. The first cut comes at 32 seconds.

The nasheed starts at the beginning of the recording, including its quiet lead-in. The first 1.56 seconds have no added effects. A faint insect call and ripples precede the first shutter. The outdoor sound is made of short isolated events. The call begins at 12.073 seconds. The market trays get a brief detail shot at 44.625–46 seconds. A visitor can zoom in by hand.

The boatman wears a red gamcha. His son wears golden yellow. Follow the turquoise cup from sehri to the empty place in the evening, then watch the same stretch of the mat after the boat comes in. Their two waves at the jetty and the pause in the embrace are staged for the wide frame. Just before iftar, the cyclist stops, the cook lowers his skimmer and the last wind passes through the paddy. The closing view reveals the whole island and settles under the title.

## Phase 15 · Final cut

### 15A · Body movement

The family braces against the mat while reaching for food. The shoulders lead, the fingers curl as the hand closes and the head meets the bite. The boy’s last steps on the jetty have individual landing times. His father yields at the knees and follows his son’s shoulders through the embrace. The performance works from a single time value so it can be scrubbed in either direction.

### 15B · Clothing and village life

A shoulder comes to rest before its scarf does. The father’s red gamcha, his son’s panjabi and the mother’s shawl have separate attachment points and different responses to movement. Six samples over the last 330 milliseconds capture weight shifts, turns and changes in speed. The hem can move freely while the seated folds remain pinned. Clothing coordinates stay attached to the rest pose. The response is an approximation of inertia and bending, without full physical cloth collision.

The supporting villagers follow separate clocks. The seller turns toward a customer as the cook works. A passer-by takes the river side of the stove. The people seated at the mat lower their hands after dua at slightly different times. Some offer a bite and others pause or look across to the family. The mosque rows still move together.

The motion history is in `dist/tailoring.mjs` and the deformation is in `dist/land.vert`. Run `node src/tailoring-test.mjs` to check the cloth response and seeking. The eight extra vectors at the end of each pose are shared by the live player and native renderer.

### 15C · Continuous camera

The camera follows the ducks to the steps, lingers over the reading, passes above the canopy and looks downriver. It changes bearing by about 18° between the reading and the father’s wave. The boat stays to the left. Overlapping actor groups keep the veranda and landing visible together. The camera positions are in `dist/view.mjs` and focus travel is in `src/optics.mjs`.

### 15D · The place at the mat

The boy sets his father’s turquoise cup down at 00:52.83. His mother follows his hand and gives a small nod. Sixty matching frames from 01:09 show the same place occupied. After the family raises their palms, the lane, the cook and the paddy take 3.75 seconds in total. The last 6.25 seconds at the mat give the father time to draw his cup closer, acknowledge his son and accept the date. The prayer and final pullback begin at 01:21.50. The enamel and wood contacts are in `src/sound.py`. The recording levels and environmental fades are in `src/mixing.py`.

Run `node src/homecoming-test.mjs` to check camera direction, overlap at the landing, foot placement, support during the hug, the cup contact and the timing of the final four cuts. `bash src/release check` runs that test with the rest of the project checks.

### 15E · Quiet soundscape

The first sound is the supplied nasheed. There is no continuous wind track. In the two passages without singing, a few ripples and soft bird calls carry the camera from one bank to the other. At 00:58.96 two taps arrive from the boat. A smaller, higher knock answers at 01:00.39. The enamel cup has its own brief resonance at 00:11.48, 00:52.83 and 01:17.29.

After the last skimmer sound, only the nasheed plays from about 01:14.17 to 01:16.33. The cook, bicycle and ambient reflections all fall silent together. The eight exploration loops target −28.4 LUFS before the player gain. A location change crossfades between two tracks. Playback of the film mutes the exploration mixer.

### 15F · Light and surfaces

The pan, glasses, jilapi, dates, fish and rice catch different highlights. Broad wood grain remains visible as fine saw marks fade with distance. The planks under the customers and the earthen stove have contact shadows. Cotton and satin catch light differently across a fold. Wisps of steam thin as they rise, and individual fireflies brighten and fade at dusk. Two sizes of warm halo soften the lanterns. The original sky, river, paddy motion and final pullback are retained.

The world and light response are in `dist/land.vert`, `dist/land.frag` and `dist/post.frag`. The new chapter views and covers also use those shaders. The far-away fallback orbit stills reuse the same island geometry. On a device with WebGL 2 the site renders these views live.

## Miniature set and wardrobe

Watch the family table at 00:08, the exchange in the lane at 00:50 and the landing at 01:06. The boy’s ochre panjabi, his mother’s rose shawl and his father’s checked gamcha are meant to stay readable after the camera pulls out.

- **People.** The cook now uses the detailed face and hands. The principal figures have reworked shoulders, sleeve caps, folded cuffs and fitted shawls. Joint blending softens the outline when an elbow bends. The child has a smaller head and narrower shoulders. Edit the shapes in `src/people.hpp`, the motion in `dist/rig.mjs` and the eye and posture cues in `dist/performance.mjs`.
- **Cloth.** The garment coordinates are attached to the rest pose. In `dist/land.frag`, the design follows the head and chest, with angular crochet on the prayer caps, a red check and a staggered floral motif on the shawls. Fine lines fade at a distance to reduce flicker. The people retain the proportions and stylisation of a handmade miniature.
- **Objects.** The pond steps have supporting timbers and pins. The jar has a painted slip band, the market has inlaid counters, and the iftar mats have woven edges and enamel settings. See `src/delta.hpp`, `src/handmade.hpp`, `src/food.hpp`, `src/utensils.hpp` and `src/mini.hpp`.
- **Lamps.** In `src/lights.hpp`, `hilal` makes the crescent, `tara` the folded star, and `misbah` the six-sided hanging lantern. The last argument to `pendant` selects 0, 1 or 2 respectively. `festoon` places them by the pond, mosque and river. `src/life.hpp` and `src/delta.hpp` place the market and lane sets. To see the lamps in daylight, open the Lane chapter and orbit the houses.
- **Lighting.** Room light, rim and shadow travel with the moving bodies. The model keeps full vertex positions, normals, wake times and performer shading. The baker uses 64 intensity levels for diffuse, fixed scenery to keep the compressed model below 25 MB.

## Play the film and explore the village

Extract the whole folder. Run the following command from its root with Python 3. On Windows the Python launcher also accepts `py serve.py`.

```sh
python3 serve.py
```

A browser will open on this computer. The address is [localhost](http://127.0.0.1:8000/). Use `--port 8001` to choose another port or `--no-browser` to print the address only. Stop the server with Ctrl+C. No build, package manager or external service is needed to watch. The MP4 in `dist` also plays directly.

- **Watch film** plays the full 16:9 frame on every screen. Tap to show controls. Rotate a phone sideways to give the image more room.
- **Explore scene** pauses the film and moves into the village. **Resume film** returns to the same point.
- **Live tour** in Explore 3D follows the film camera on WebGL 2 devices. Tap the camera button to start. Drag the view to take over, then use the camera button again to follow the story from that moment. The soundtrack drives the clock. Live motion quality depends on the device.
- **Explore 3D** lets you drag to orbit, pinch or scroll to zoom, and use two fingers or Shift-drag to move the point of interest. Double tap to return to a wide view. Choose one of twelve places and moments to watch its action. Choose it again to replay it. In the wide view, the four luminous rings go directly to the veranda, pond, bazar and jetty.
- The player uses WebGL 2. Devices without the necessary graphics or decompression support get rendered views with zoom and pan. The narrow-screen images in `dist/portrait` are stills for this feature. All moving film excerpts use the one landscape video.
- With focus on the scene, Space toggles playback, M toggles sound, F toggles fullscreen and Escape returns home.

**Publish only the contents of `dist/`.** Preserve its relative paths. Use a static host with JavaScript MIME support for .mjs and byte ranges for MP4 seeking. The source ZIP includes the supplied recordings in `inputs/` for the owner’s editing use. Keep that folder private. The web player uses only the finished mix and eight environmental loops.

In the MP4 the brief touch cues are choreographed in the film shader. They appear on the later approaches to the bazar and the jetty. The opening stays clear. They disappear when the camera reaches the people. In the browser, the touch cues respond to the viewer. The WebGL view uses the same camera data as the film. The optional film blur and colour finish run only on export.

## Edit a shot

1. In `dist/view.mjs`, find the rail whose time interval contains the shot. Each row specifies time, bearing, elevation, frame width at focus, three world coordinates, lens and the phone view for exploration. Width controls how quickly the miniature opens out around a subject. Separate rails are cuts.
2. In `src/optics.mjs`, adjust focus travel and aperture. At 24 fps the shutter samples the camera 10 milliseconds on either side of frame time, clipped to the current shot. `dist/post.frag` uses depth and those two cameras to blur the image along its path. Live exploration uses a less expensive pass.
3. Rebuild the player with `node src/player-build.mjs` and preview the shot with `bash src/release sample 62.41`. This writes an ungraded still to `output/sample.png`. Only a new film render changes the MP4. Edit the individual modules because the build replaces `dist/miniature.mjs`.

### Timing the actors

The film clock starts at 0. The village clock starts at 5 and stops at 98. Add **5 seconds** to any timestamp in [the shot list](src/story.md) when working with the rails, renderer, chapter markers, sound mix or performance cues. For example, use `bash src/release sample 11.8` for the lid lift at film time 6.8. Source reels begin at frame 120. All 2,232 frames play at 24 fps. The web player converts between clocks when seeking, switching to live mode and resuming the movie.

In `dist/view.mjs`, `stageTime` translates village time to the actor and prop cues in the older 80-second scene. It gives the arrival and prayer more time while the wind and breathing keep moving at their usual pace. The key correspondences are 74 → 71.5, 82.85 → 71.68, 86.5 → 75 and 98 → 80. `dist/rig.mjs` and the vertex shaders receive both clocks. Check a timing change with `node src/continuity-test.mjs` and `node src/motion-test.mjs` before rendering.

## Rebuild the landscape master

The included baked model is ready for a camera or sound edit. The edited shots from 00:04 to 00:12 and 00:20 to 01:21.50 were rendered again. The rest of the picture retains the approved Phase 15 frames, including the opening stars and the final prayer and title. The updated shots use the same 1280 × 720 camera and 4× multisampling. Both deliveries use the new stereo mix. A fresh build renders the entire film from the included assets. The mix can be rebuilt using the included local audio files. Re-encoding audio can change individual samples. The native render was tested on Linux with Bash, GCC, gzip, Mesa with surfaceless EGL and OpenGL ES 3, Node 24, Python 3.12 and FFmpeg 7.1 with ffprobe, libx264, AAC, libwebp, drawtext, loudnorm and ebur128. The package pins the NumPy and SciPy versions. The C++ model baker additionally requires Embree 4 and OpenMP.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r requirements.txt
bash src/release check
bash src/release sample 62.41
bash src/release all
```

The full build unpacks the model, compiles the native renderer, generates the soundscape, mixes the two supplied recordings, renders 41 reels, grades and titles the film, writes the delivery files and runs the checks. Hardware and driver differences can change render time and pixel values. Allow several GB of free space. The master is `output/Ramadan_Coming_Final_Landscape.mp4` at 1280 × 720 with stereo AAC at 256 kbps. The site copy in `dist/film.mp4` is 960 × 540 with stereo AAC at 160 kbps. Both play at 24 fps.

| Task | Command |
|---|---|
| Use one worker on a smaller machine | `WORKERS=1 bash src/release all` |
| Resume an interrupted render with the same scene, shaders and camera | `RESUME=1 bash src/release all` |
| Regenerate geometry, lighting, stills and film after changing the C++ model | `REBAKE=1 bash src/release all` |
| Refresh site stills from the cached model | `bash src/release stills` |
| Reuse the approved audio in a fresh visual edit after rendering and grading | `bash src/keep-mix /path/to/master.mp4 /path/to/site.mp4` |
| Rebuild and test only the stereo mix | `bash src/release mix` |
| Update audio after a full build without rendering any frames | `bash src/release remix` |
| Start an audio edit in a fresh folder with the separately downloaded master | `bash src/release remix "/path/to/Ramadan_Coming_Final_Landscape.mp4"` |
| Decode both exports and check duration, cuts, audio and site | `bash src/release verify` |

Run these commands in the project root. The first remix with a downloaded master restores a picture cache. Omit the extra filename on subsequent runs. After a visual change, run a fresh full build with resume disabled. Set `RELEASE_ROOT` to choose a different output directory. `NASHEED_CLIP`, `FAJR_CLIP` and `TITLE_FONT` can override the local input files. Cue times and level checks are specific to the supplied recordings. The Cormorant Garamond and Manrope licenses are included.

Before publishing a new visual cut, change the matching `?v=` values in `dist/index.html` together. The bundled player forwards that version to its WebGL resources, orbit images and movie so returning viewers receive the same release.

## Sound and checks

`src/sound.py` synthesizes the river, sky, props, answering taps and loops. `src/mixing.py` starts the nasheed from its beginning, cues the azan, balances the kitchen sounds under the singing and checks the isolated tracks for gaps or overlap. `src/master.py` measures loudness and applies a fixed gain. `src/audio-test.py` compares the opening to the supplied MP3 at its original timestamps and measures the encoded files in stereo and folded to mono. To keep isolated voice tracks on a local rebuild, run `STEMS=1 bash src/release mix`.

`src/test` checks the 3D model, camera, visible gestures, playback, seek behavior, responsive controls and environmental sound. `src/lamps-test.py` reads the glass materials and switch-on times from the packed model at the family door and eight neighbouring houses. If you move or replace a pendant, update its expected position, type and timing in that test. `src/angles-test.mjs` simulates the player on a device without WebGL and checks that all 600 angles and 24 chapter views can be selected.

`src/verify.py` decodes both landscape copies and checks each cut, the final title, frame count and stereo channels. The archive’s `SHA256SUMS.txt` covers the files as delivered. Check them before editing with `sha256sum -c SHA256SUMS.txt` from the project root.

## The village at dawn and dusk

The star field, soft sky glow and crescent are drawn in `dist/sky.frag`. Stars fade as the Fajr light rises. The paddy field keeps its original wind. The bank now answers it with shorter ripples of grass. The family doorway keeps its large crescent, flanked by a glass star and a brass lantern. The other houses, the lane and the stalls alternate the three shapes. The mosque retains its central crescent and paired minaret lights. The first veranda light appears with the waking houses and the jetty lights come up as the boat draws in.

- `src/details.hpp` adds the pairs of sandals, pegged laundry, child at the lantern, fireflies and an older man walking with a cane.
- `src/lights.hpp` builds brass mounts, crescent shells, hanging stars and lanterns. `dist/land.vert` controls each light in the main image and reflection pass.
- `src/botany.hpp` adds grass, waterside reeds, lily pads and flowers. The six wakes and the near duck’s dip use the same timing in `dist/river.frag` and `dist/land.vert`.
- `src/kitchen.hpp` builds the cook and the rolled metal lid. The cook’s hand and lid share the knob position in `dist/rig.mjs`. The steam releases as the lid tilts and dies down when it closes.
- `src/sehri.hpp` builds rice, fish steaks in jhol, dal, bhorta, a halved egg, sliced cucumber and small accompaniments on enamel plates. The steam and stove light are anchored to the veranda in `dist/post.frag` and `dist/land.vert`.
- `src/food.hpp` sweeps loose coils of jilapi, crimps singara, raises crisp edges on piyaju and models folded dates, chickpeas and coriander. The same shapes sit on the counter, the gift plate and the iftar mat. A generated market still guided the styling. The renderer draws the shapes and surfaces from code.
- `src/handmade.hpp` and `src/life.hpp` shape the market awnings, stove, cups, citrus and bicycle. The fabric moves in the crosswind. Surface details on oil, enamel, woven cane and canvas follow the object.

## Shape and motion

On the film clock the rice lid opens at 6 seconds. The father, child and mother take bites at 7.43, 9.02 and 10.54 seconds. Look for the turquoise cup at 10.25 seconds and again at the empty place at iftar. The gift changes hands at 50.73 seconds. The boat arrives after the knocks at 58.96 and 59.29 seconds and the boy’s answering tap at 60.39 seconds. Father and son embrace at 66–67.5 seconds. Watch for raised palms at 70–71.5 seconds and the first date changing hands at 79.4 seconds.

- `dist/performance.mjs` times gaze, eyelids, brows, jaw and cheeks against the gestures in `dist/rig.mjs`. Reactions are functions of the film clock, so seeking into a glance and replaying from the start give the same pose.
- `dist/land.vert` bends the fabric around moving joints. A sleeve maps to the current shoulder, elbow and wrist. The hem follows the step, while the folds near the cuff respond to the bend.
- The background cast includes 23 walkers, nine people at stalls, 25 diners and 30 worshippers. The shared prayer cue keeps the rows together. The market and meal have separate timings. The browser uses `dist/visibility.mjs` to skip distant groups outside the camera frustum.
- `src/sculpt.hpp` derives a continuous normal field from profile rings and swept curves. The baker retains these normals on soft forms and uses face normals on hard architecture. Short occlusion rays look for surfaces of the same performer, preventing an actor from a different chapter from casting a shadow across the face.
- `src/people.hpp` builds separate proportions for adults and children. The scarf opening follows the cheek and chin, the cap has two stitched bands and the gamcha crosses the shoulder. Hands, cuffs, crossed shins and split side panels are articulated around the existing gesture targets. Background figures use simpler detail.
- `src/animals.hpp` builds an adult duck, smaller downy ducklings, a kitchen cat and a village dog. Their local part numbers select head, tail or foot motion in `dist/land.vert`. A waterline offsets swimming bodies. Land strides advance with distance travelled. Fur and down grow directly from the resting mesh, inheriting the movement of each head, ear, tail and paw. The dog turns its head when the boy stops.
- `src/utensils.hpp` builds settings with curved rims, separate fruit, chickpeas and fritters. `dist/land.frag` samples material details in the original mesh coordinates so the grain and fibres follow motion. Light glances off the glaze and brass. The mat, lane and landing receive local contact shadows.

The figures are stylized miniatures. Code controls joint alignment, cloth movement and facial performance. Background villagers have simpler faces than the family. The camera keeps the group in view for the exchanges on the veranda, lane and jetty.

The project uses original geometry and a shared native and browser renderer. The [GLSL studies](https://github.com/gokayfem/glsl-studies), [cinematic scene guide](https://github.com/michaelheina/threejs-cinematic-skill-for-agents) and [animaJS](https://github.com/maxliebscher/animaJS) served as visual and technical references for materials, shot review and foot contacts. The site has no runtime dependency on those repositories.
