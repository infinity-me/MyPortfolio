# AMANVERSE

A Vite portfolio for Maurya Aman Satyendra. The project runs locally with Node 22.12+ or Node 24. Install dependencies with `npm ci` and run `npm run dev`. Use `npm run build` and `npm run preview` to check the production bundle. Serve the generated `dist` directory at the site root, including its `professional` subdirectory.

The homepage switch connects two independently loaded views. The 3D studio at `/` uses Three.js and WebGL 2. The professional portfolio at `/professional/` works without WebGL and remembers the visitor’s light or dark preference in `amanverse.theme`. Both pages use the same project and certificate records. The project covers in `public/work` are illustrations. The professional portrait is a studio-style image generated from Aman's photographs.

## 3D World

Scroll to stand and approach the hologram. Scroll back before the flick to rewind. Press Enter or choose Enter my world for automatic playback. Press Enter again, Escape or Skip intro to jump to the island. Reduced motion skips the film and moves between camera stops immediately. The first interaction starts an original Web Audio loop unless you have explicitly turned it off. The AMANVERSE mark returns to the studio.

| Control | Action |
| --- | --- |
| Drag in the studio | Turn and tilt the camera. Reset view restores the opening angle |
| Touch in the studio | Swipe horizontally to look around, vertically for the story, or pinch to explore |
| Studio objects | Try the seated visitor’s head, mug, lamp, monitor, clock, books, certificates, window or gallery door |
| WASD | Move relative to the camera |
| Arrow keys | Orbit and tilt while walking or standing. Adjust sensitivity from the map |
| R or the A.M.I. button | Ask questions, get directions, play rock-paper-scissors or change companion settings |
| Shift, Space | Run, jump |
| Drag, wheel or pinch | Orbit or change distance |
| Click the ground or a building | Walk there around obstacles |
| E, Enter or the action button | Open the nearby door, profile or exhibit |
| M | Choose a road, open the journal, visit the campus or gallery, or walk to a specific exhibit |
| V or the planet icon | Enter Universe View. Press V or Escape to return to the same spot |
| Wheel, pinch, + and − | Change altitude through aerial, world, planet and space views |
| Drag in Universe View | Rotate. Use Shift + drag, a secondary mouse button or two fingers on the map to pan |
| Map markers | Travel to a destination. The small arrow beside a project in the M menu opens its site in another tab |
| Escape | Close a panel, leave the overhead view or return to the island |
| Touch | Use the stick, drag to look and tap the jump and interaction buttons |

## Things to try

- Click A.M.I. on the desk five times. Accept or decline the invitation. In the world, press R and ask “take me to Dera”. The map lights the walking route. Use movement keys or Escape to cancel.
- Turn around to see the sofa, certificates, gallery door, books and project souvenirs. Quick portfolio has shortcuts to the room interactions. The middle shelf holds the Book of Aman. Use arrows, swipes or the chapter selector and switch to larger text with Aa. Close the book to return it to the shelf.
- Walk toward the central plaza and press E or tap Meet the four pioneers. Choose Tesla, Ramanujan, Einstein or Lovelace for an individual view, or All four for the full monument. Choose 360° to orbit the group. Expand About Maurya Aman Satyendra for the portfolio bio.
- Press M on the island, select an activity, then choose Walk & interact. Try the bench games, take fruit for later, meet the animals or board a train. The train offers five cameras, a sightseeing loop and individual stops. Choose Narration off to enable spoken captions on browsers with speech synthesis. Sound must be on. A full loop earns The Wanderer. Choose Watch sunset on the map to visit the hill.
- Press V and zoom all the way out. Beyond AMANVERSE plays at maximum distance. Watch with A.M.I. for an extra scene. Look for the bright star after the signature. Return to Earth resumes play. The journal keeps the replay control after the first discovery.
- Earn the other nineteen discoveries to see Master of AMANVERSE. The journal then offers a local postcard download. In A.M.I. preferences you can switch the golden finish and plaza constellation, or enable flight in View from above.

## Content and checks

After `npm run build`, run `npm test` with Chrome installed. It runs the progress, route, runner, cosmic and project tests in sequence. A temporary loopback preview serves the browser tests. To select a group, use `npm test -- games rail nature` or run `npm test -- all` to include the longer browser walkthroughs. Setting `WITH_AMI=1` starts the tour and town tests with a local companion preference. They use temporary browser profiles.

The seven project summaries, links and stacks are in `projects.js`. `exhibits.js` contains résumé-based details and illustrative, local interactions. The example payments, bookings, interviews and other actions never contact the live services. The visitor’s browser stores discoveries, scores, preferences and chess history under `amanverse.explorer.v1`. The Book of Aman keeps a session bookmark. No login is needed. Use Quick portfolio → Explorer’s Collection → Reset progress to clear local progress. The six document records and their original links are in `certificates.js`. The certificate viewer supports pan, pinch, wheel, zoom buttons, rotation and Fit. See PROGRESS.md for verification notes. The résumé and project URLs are links, not API dependencies.

With the server running and Chrome installed, run these commands from the repository root. Set `PORTFOLIO_URL` if the server uses a different URL from http://localhost:5183. Screenshots go to `qa/`.

- `node tests/professional.mjs` checks the mode switcher, theme persistence, responsive layouts, project filters, details, certificates and contact links on desktop and touch screens.
- `node tests/story.mjs` checks contact, camera controls, scroll reversal, automatic entry and gallery inspection.
- `node tests/react.mjs` exercises body click, drag, head tap, coffee and the project journal.
- `node tests/film.mjs` stops scrolling just beyond contact and captures the automatic return and film at controlled timestamps.
- `node tests/touch.mjs` covers phone gestures, certificates, contact links, reduced motion and Universe View.
- `node tests/orbit.mjs` captures each camera stage and the closing message.
- `node tests/return.mjs` checks each gallery station, new-tab destinations and exact camera and avatar restoration.
- `node tests/play.mjs` plays the intro and walks through Safarnama in real time.
- `node tests/tour.mjs` walks through all seven doors and exercises all 21 stations.
- `node tests/mobile.mjs` checks touch navigation, the group and individual statue views, and a Dera interaction.

- `node tests/studio.mjs` checks the clock, lamp, monitor, bookshelf, certificate wall, door and journal.

- `node tests/beyond.mjs` checks the five-tap invitation, space chapter, contact panel, hidden star, persistence and replay without a second notification.
- `node tests/room.mjs` reads all chapters and exercises both sofa outcomes.
- `node tests/objects.mjs` checks the backpack, project portal, walk through the gallery doorway, physical return door and guided routes.
- `node tests/town.mjs` exercises a chess opening, the three other games, pause, restart, exit, the dog, mango, walking snack and train.
- `node tests/rail.mjs` boards at Museum, checks the destination menu and caption changes, switches narration and earns The Wanderer on a full return trip.
- `node tests/nature.mjs` visits the sunset, picks five fruits and meets the six animals. Set CLOSEUPS=1 to repeat just the lakeside and rabbit cameras.
- `node tests/games.mjs` resumes a chess fixture, finishes a ten-pair board and repeats Dash to check input cleanup.
- `node tests/runner.mjs` starts a temporary local test server and checks Dash scoring, restart and collisions in fixed lanes at two speeds.
- `node tests/trails.mjs` starts a temporary local test server and checks approaches to island targets against the world’s collision geometry.
- `node tests/progress.mjs` runs without Chrome and checks duplicate suppression, persistence, counters and reset for all twenty awards.
- `node tests/portrait.mjs` checks and captures all four sculptures and the full group.
- `node tests/master.mjs` preloads eighteen awards in an isolated browser profile, walks the career timeline and checks the final unlock, postcard download and reset.

## Optional integrations

The companion answers locally from portfolio data. The optional build flag `VITE_AMI_SERVICE=enabled` lets unmatched questions reach a separately hosted same-origin `POST /api/ami` service. The expected JSON fields are `question` in the request and `answer` in the response. Configure credentials on that server only. No remote AI service is configured here.

The plaza monument is generated by `monument.js`. Run `npm run export:monument` with Chrome installed to export and reload `models/pioneers.glb` for verification. The Y-up model includes four sculptures and their shared base. The site constructs the scene locally and loads no external statue model.

## Outdoor rendering

The island uses textured stone and turf, metallic bronze and brass, soft filtered sun shadows and a prefiltered HDR environment. The plaza and lagoon share one planar reflection camera. The particle pass changes from pollen to fireflies at sunset. A depth-aware pass integrates shadowed volumetric haze and grades highlights and shadows. Shadow refresh, reflection updates, resolution, multisampling and fog sampling adapt to the view or render budget. The office and project interiors keep their own lighting.

## Asset provenance

- The six clips in GLB are from the [KinemIQ release of Quaternius animations](https://github.com/Kinemiq/free-game-animations/releases/tag/v1.0), CC0. The accompanying notice is in tools/README.txt. Run `node tools/bake.mjs` to resample joint positions into motion.json. Actor geometry, typing, seated pose and animation blending are built in actor.js and sculpt.js.
- The supplied portrait was processed locally with MediaPipe to extract landmark geometry. face.json is used at runtime with modeled hair, ears and clothing. Regeneration is optional and requires Python, mediapipe and the [face landmarker model](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task) in the root as face.task. Run `python tools/face-data.py`. The result is a stylized likeness.
- Technology marks come from [Simple Icons](https://simpleicons.org/). Run `node tools/icons.mjs` to regenerate icons.json. Manrope and Space Mono are bundled locally from Fontsource.
- The HDR environment is [Venice Sunset from Poly Haven](https://polyhaven.com/a/venice_sunset), distributed under [CC0](https://polyhaven.com/license). The 1K Radiance file is served locally from `public/venice_sunset_1k.hdr`.
- The skyline, surface maps, audio, effects, architecture and project scenes are generated by the application.
