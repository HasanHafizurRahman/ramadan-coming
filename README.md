# Ramadan Coming

A miniature film about a family waiting for iftar in a riverside village in Bangladesh. Phase 16C–E follows the boy from the sehri mat to the jetty and back to his family.

## Watch

Open the [comparison](Review/Ramadan_16D_Comparison.mp4) to see the original cast above the new one. Each take uses the same lens, focus, light, shutter and camera movement. The [clean study](Review/Ramadan_16C_Landscape.mp4) gives the new performance the whole screen. Both run for 12.5 seconds and use a closer camera than the full film.

| Start in the study | Moment in the film | What to watch |
| --- | --- | --- |
| 0.00 s | 00:08 · Sehri | The boy looks up before his head turns. Each person takes a bite at a different time. |
| 4.25 s | 01:00 · The signal | His fingertips lift off the mooring post, tap the wood and rise again. |
| 6.50 s | 01:06 · Homecoming | His father bends with the impact, holds him with one hand and pats him with the other. |
| 9.50 s | 01:20 · Iftar | The three pairs of hands move at slightly different times as the family settles for dua. |

The two full movies run for **1 minute 33 seconds**, with 2,232 frames each at 24 fps. The portrait camera has its own framing throughout. Both follow the same edit and share the approved stereo audio stream. The two unlabelled masters are separate downloads. This archive includes the complete [portrait](dist/film-portrait.mp4) and [landscape](dist/film.mp4) web editions.

| Orientation | Master | Web edition |
| --- | --- | --- |
| Portrait | 720 × 1280 | 540 × 960 |
| Landscape | 1280 × 720 | 960 × 540 |

## Explore the village

Extract the entire folder. Inside `Ramadan_Coming`, run `python3 serve.py` on macOS or Linux, or `py serve.py` on Windows. A browser opens at [localhost](http://127.0.0.1:8000/). Press Ctrl+C in the terminal to stop the preview. Python 3 is sufficient for this step.

- **Watch film** chooses a movie when playback starts. Hold a phone upright for portrait or turn it sideways for landscape.
- **Explore 3D** lets you drag around the village. Tap a ring to visit a place. Choose **Live tour** to follow the film camera and drag to take control again.
- The live scene uses WebGL 2. Devices without the required graphics or decompression support can use the rendered views. The package includes 24 chapter views, three covers and 600 views around the island.

The static site is the contents of `dist`. Keep its paths, asset names and notices together. A static host should serve JavaScript modules, byte ranges for media and the binary scene unmodified. Keep the working files and the original recordings in `inputs` private. This archive does not publish anything.

## What changed

**16C · Performance.** The boy glances at his parents and shifts his balance for the run. His father braces, catches him and relaxes into the embrace. The parents and child have separate timings for looking, breathing, eating and praying. The rig samples absolute time so seeking back to the jetty replays the same contact.

**16D · Comparison.** Both takes use the same 300 camera samples. The original take uses the approved pre-16 geometry, shaders and performance. The second take shows the new family in the finished village. These closer views make it easier to judge the eye lines, sleeves and hands.

**16E · Villagers.** The updated scene retains the 14 family appearances and refits 95 additional placements. Some people recur in several locations. The bake keeps the existing scenery, props and their lighting. Nearby figures retain more facial geometry. Distant figures use lighter versions of the same dressed meshes.

These are stylized miniature figures. The folds use joint weights and delayed motion. Close views may reveal fabric intersections or a small gap as a hand settles. The live player has automated coverage for its controls, camera, orientation and scene loading. Live playback in a browser could not be confirmed here.

## Make changes

| To change | Start with |
| --- | --- |
| Eye lines, breathing, expression | `dist/performance.mjs` |
| Feet, reach, hands and contact | `dist/rig.mjs`, `dist/land.vert` |
| Clothing, hair and skin | `dist/tailoring.mjs`, `dist/land.frag`, `src/cast/weaving.py` |
| Supporting roles and positions | `src/cast/village.py`, `src/cast/marks.txt` |
| Film cameras and depth of field | `dist/view.mjs`, `src/optics.mjs` |
| Review cameras and captions | `dist/study.mjs`, `src/cast/compare.py` |
| Site interface and film selection | `dist/studio.mjs`, `dist/assets.mjs`, `dist/index.html` |

After editing a browser module, run `node src/player-build.mjs` to refresh the combined player. The editable files remain alongside the generated bundle.

## Rebuild and verify

Use a working copy. For the existing model the Linux pipeline uses Bash, Python 3.12, Node 24, g++, EGL, OpenGL ES 3 and FFmpeg 7 with ffprobe, libx264, libwebp, drawtext and ebur128. Mesa llvmpipe works on CPU. For a full scenery bake, the separate `src/build` script also needs OpenMP and Embree 4.

Check an untouched extraction with `sha256sum -c SHA256SUMS.txt`. In a Python virtual environment, install the pinned packages and run the project checks.

```bash
python3 -m pip install -r src/cast/requirements.txt
bash src/phase16 check
```

From the same folder, use the commands below as needed. The render steps write working files to `output` and high-quality exports to `output/Review`. They update the matching media in `dist` and leave the supplied top-level `Review` folder alone.

| Command | Result |
| --- | --- |
| `bash src/phase16 prepare` | Refresh the player, decode the scene to `world.bin` and compile the renderer. |
| `bash src/phase16 fit` | Refit the supporting cast from `src/cast/16B.dat` with the existing wardrobe and check the geometry. |
| `bash src/phase16 compare` | Render the two studies and check their timing and sound. |
| `bash src/phase16 film` | Render the full films, copy the approved audio, make both web movies and check each export. |
| `bash src/phase16 stills` | Regenerate the chapter, cover and orbit pictures. |
| `bash src/phase16 verify` | Check the rebuilt movies, audio, review clips, cameras, scene, contact and player. |
| `bash src/phase16 all` | Render and check the complete set from the current scene. |

The film renders in 27 sections per orientation. Running the command again resumes completed sections. For a new edit, set `export RELEASE_ROOT="$PWD/output/revision2"` before rendering so no section or cached study frame comes from an earlier version. Use `export PER_GATE=1` to reduce concurrent film workers on a low-memory machine. A partially rendered batch of stills can resume with `STILL_RESUME=1 bash src/phase16 stills` if the scene has not changed.

The shipped geometry is ready for animation and camera edits. `src/cast/16B.dat` preserves the family and their lighting. `src/cast/original` contains the earlier geometry and alternate shaders used in the comparison. [Phase 15 notes](Phase15.md), `src/release` and `src/cast/rebuild` document previous stages. Use `src/phase16` for this edition.

## Sound and credits

The 93-second mix in `inputs/approved.m4a` comes from the approved film. The two studies share the previously approved short mix in `inputs/study.m4a`. The supplied recordings are retained for editing and verification. Both editions of the film keep the original audio packets.

The family and villagers use modified portions of the 3D Slicer orientation marker in `inputs/Human.vtp`. Manrope and Cormorant Garamond are bundled with their font notices. The character attribution and terms below also appear in the [site notice](dist/Slicer-Notice.txt).

```text
Ramadan Coming · Phase 16C–E
Modified character geometry

The family and villagers use modified portions of the Human.vtp orientation
marker distributed with 3D Slicer 5.12.4. This is an adaptation for a
miniature film. The fitting, costumes, surface colours, articulation,
expressions and motion were created or adjusted for this production.
The original orientation marker is available in the 3D Slicer distribution
under share/Slicer-5.12/OrientationMarkers/Human.vtp.

The terms below apply to the Slicer material.

All or portions of this licensed product (such portions are the "Software") have been obtained under license from The Brigham and Women's Hospital, Inc. and are subject to the following terms and conditions:

PART B. DOWNLOADING AGREEMENT - License from Brigham with Right to
Sublicense ("Software License").

1. As used in this Software License, "you" means the individual
   downloading and/or using, reproducing, modifying, displaying and/or
   distributing the Software and the institution or entity which
   employs or is otherwise affiliated with such individual in
   connection therewith. The Brigham and Women's Hospital,
   Inc. ("Brigham") hereby grants you, with right to sublicense, with
   respect to Brigham's rights in the software, and data, if any,
   which is the subject of this Software License (collectively, the
   "Software"), a royalty-free, non-exclusive license to use,
   reproduce, make derivative works of, display and distribute the
   Software, provided that:

(a) you accept and adhere to all of the terms and conditions of this
Software License;

(b) in connection with any copy of or sublicense of all or any portion
of the Software, all of the terms and conditions in this Software
License shall appear in and shall apply to such copy and such
sublicense, including without limitation all source and executable
forms and on any user documentation, prefaced with the following
words: "All or portions of this licensed product (such portions are
the "Software") have been obtained under license from The Brigham and
Women's Hospital, Inc. and are subject to the following terms and
conditions:"

(c) you preserve and maintain all applicable attributions, copyright
notices and licenses included in or applicable to the Software;

(d) modified versions of the Software must be clearly identified and
marked as such, and must not be misrepresented as being the original
Software; and

(e) you consider making, but are under no obligation to make, the
source code of any of your modifications to the Software freely
available to others on an open source basis.

2. The license granted in this Software License includes without
   limitation the right to (i) incorporate the Software into
   proprietary programs (subject to any restrictions applicable to
   such programs), (ii) add your own copyright statement to your
   modifications of the Software, and (iii) provide additional or
   different license terms and conditions in your sublicenses of
   modifications of the Software; provided that in each case your use,
   reproduction or distribution of such modifications otherwise
   complies with the conditions stated in this Software License.

3. This Software License does not grant any rights with respect to
   third party software, except those rights that Brigham has been
   authorized by a third party to grant to you, and accordingly you
   are solely responsible for (i) obtaining any permissions from third
   parties that you need to use, reproduce, make derivative works of,
   display and distribute the Software, and (ii) informing your
   sublicensees, including without limitation your end-users, of their
   obligations to secure any such required permissions.

4. The Software has been designed for research purposes only and has
   not been reviewed or approved by the Food and Drug Administration
   or by any other agency. YOU ACKNOWLEDGE AND AGREE THAT CLINICAL
   APPLICATIONS ARE NEITHER RECOMMENDED NOR ADVISED. Any
   commercialization of the Software is at the sole risk of the party
   or parties engaged in such commercialization. You further agree to
   use, reproduce, make derivative works of, display and distribute
   the Software in compliance with all applicable governmental laws,
   regulations and orders, including without limitation those relating
   to export and import control.

5. The Software is provided "AS IS" and neither Brigham nor any
   contributor to the software (each a "Contributor") shall have any
   obligation to provide maintenance, support, updates, enhancements
   or modifications thereto. BRIGHAM AND ALL CONTRIBUTORS SPECIFICALLY
   DISCLAIM ALL EXPRESS AND IMPLIED WARRANTIES OF ANY KIND INCLUDING,
   BUT NOT LIMITED TO, ANY WARRANTIES OF MERCHANTABILITY, FITNESS FOR
   A PARTICULAR PURPOSE AND NON-INFRINGEMENT. IN NO EVENT SHALL
   BRIGHAM OR ANY CONTRIBUTOR BE LIABLE TO ANY PARTY FOR DIRECT,
   INDIRECT, SPECIAL, INCIDENTAL, EXEMPLARY OR CONSEQUENTIAL DAMAGES
   HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY ARISING IN ANY WAY
   RELATED TO THE SOFTWARE, EVEN IF BRIGHAM OR ANY CONTRIBUTOR HAS
   BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES. TO THE MAXIMUM
   EXTENT NOT PROHIBITED BY LAW OR REGULATION, YOU FURTHER ASSUME ALL
   LIABILITY FOR YOUR USE, REPRODUCTION, MAKING OF DERIVATIVE WORKS,
   DISPLAY, LICENSE OR DISTRIBUTION OF THE SOFTWARE AND AGREE TO
   INDEMNIFY AND HOLD HARMLESS BRIGHAM AND ALL CONTRIBUTORS FROM AND
   AGAINST ANY AND ALL CLAIMS, SUITS, ACTIONS, DEMANDS AND JUDGMENTS
   ARISING THEREFROM.

6. None of the names, logos or trademarks of Brigham or any of
   Brigham's affiliates or any of the Contributors, or any funding
   agency, may be used to endorse or promote products produced in
   whole or in part by operation of the Software or derived from or
   based on the Software without specific prior written permission
   from the applicable party.

7. Any use, reproduction or distribution of the Software which is not
   in accordance with this Software License shall automatically revoke
   all rights granted to you under this Software License and render
   Paragraphs 1 and 2 of this Software License null and void.

8. This Software License does not grant any rights in or to any
   intellectual property owned by Brigham or any Contributor except
   those rights expressly granted hereunder.

PART C. MISCELLANEOUS

This Agreement shall be governed by and construed in accordance with
the laws of The Commonwealth of Massachusetts without regard to
principles of conflicts of law. This Agreement shall supercede and
replace any license terms that you may have agreed to previously with
respect to Slicer.

```
