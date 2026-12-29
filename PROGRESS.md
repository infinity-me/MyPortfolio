# AMANVERSE implementation log

This iteration extends the existing Three.js application, animated visitor, portrait-derived mesh, office film, island, seven playable projects and their interactive examples. The résumé and certificate scans provide content. The user brief defines the interactions.

## Implemented and exercised

| Area | Changes | Evidence |
| --- | --- | --- |
| Identity and links | AMANVERSE and Maurya Aman Satyendra in the page, metadata, scenes and journal. Primary project actions use projects.js. Dera’s former GitHub Pages link returned 404, so the secondary action uses the official Android download page. MySpace Notes retains its repository. | All seven primary sites, Dera’s current release page and the MySpace repository returned HTTP 200. The browser tour checks the project panel targets. The return test checks the map destinations and new-tab behavior. |
| Contact | Branded email, WhatsApp, call, LinkedIn, Instagram and GitHub actions with direct email and phone text, clipboard controls and a keyboard-accessible dialog. | Desktop clipboard check and mobile link checks. No message, phone call or email was sent. |
| Studio | New shelving, achievement wall, workbench, souvenirs, lounge, clock, lighting, kinetic decor, orbit and reset. Head joint picking is gated by gesture distance and animation state. | Desktop and phone orbit screenshots. Body click, drag, head reaction and mug checks. |
| Introduction | A pinned two-viewport studio drives authored seated poses, two-link joint constraints, a sampled gait, wrist and finger animation. Physical fingertip contact commits the automatic return. The existing monitor search, Enter press and room transformation follow. | The film test stops input at about 86% and reaches the island automatically. The story test reverses partway through standing and replays with the button. |
| Hall | Six physical exhibits use local previews, large inspection images and original Drive links. The map can guide the visitor to each case. | All six walked and opened in Chrome, with the in-world count reaching six. All six large images decoded in the phone-size viewer. |
| Island | Added a museum, UIET campus, canal, bridges and elevated railway. The route planner and manual movement share water restrictions. | The browser tour entered all seven buildings, checked all 21 station examples, returned to the plaza and revisited the studio. |
| Universe View | Separate aerial camera and space scene, eased transitions, aerial detail reduction, an orthographic city render mapped to the globe, procedural terrain, day and night, atmosphere, stars, satellites and future planets. | Orbit, globe rotation, staged closing text, panning, marker travel and multiple consecutive visits tested. The return test compares both the camera and the avatar matrices at the campus, final certificate and Dera cash planner. |
| Audio and loading | Gesture-initiated Web Audio, effects, quieter gallery steps, adaptive score, visibility pause and explicit mute. Project interiors and Universe View load separately on demand. Inactive interiors remain cached outside the scene graph. | The mobile test measures non-silent audio, suspension and resumption. The return test checks initial requests. Vite produces separate project and universe chunks. |

## Expanded experience

The new acceptance review is in [AUDIT.md](AUDIT.md). The island now has curved roads, five fruit trees, six animal encounters, a four-station train and game benches. The studio offers a walk to the gallery, a book with fourteen spreads, a sofa rest and a dream entrance. A.M.I. follows the visitor and can guide them through the island.

The Explorer’s Collection stores twenty gameplay achievements separately from the six certificate records. Beyond AMANVERSE runs at maximum camera distance. It includes the first-time emblem, the optional companion scene, a signature constellation, a hidden star and replay. The Master test starts with eighteen awards, earns the career timeline award and verifies the final event and postcard.

A second project tour with the companion enabled earned the shared exploration award after seven different worlds. It also verified the seven district approaches and all 21 saved exhibit IDs. The game checks now include two consecutive Dash sessions, keyboard handler removal, pause, restart and a fresh return to the bench.

The seven project sites remain external. The browser regression checks Dera’s popup target using an intercepted request to keep network timeouts separate from camera and state checks. A direct HTTP request to the Dera homepage returned 200.

### Navigation, rail and discovery checks

The route planner now evaluates distance on the walkable plane. The hill and surrounding houses have separate footprints. A browser test samples routes from the plaza to all 41 targets against water and object boundaries. The dusk camera looks through a gap in the skyline and clears the sign from the shot. Wind, footstep reactions, startled birds, bridge ripples and the changing sun are animated. The route test covers geometry. The nature test separately plays the sunset, all five fruit pickups and all six animal interactions through the map.

The city tour now announces thirteen locations in their order along the tracks. Escape from the destination menu returns to the ride. A complete trip from Museum and back earned The Wanderer. Narration uses the browser speech interface when enabled. The button and captions were tested. Voice quality and pronunciation depend on installed voices.

The plaza now groups four fixed bronze sculptures on one base. Each name in the inspection panel selects a close-up and a short explanation of the object shown. Beyond AMANVERSE now has a wider star field, shaded planetary bands and a dedicated journal emblem. The browser check verifies the locked hint, all three companion phrases, a single achievement, saved date, replay and optional final star.

The chess test uses an isolated saved match one move from checkmate. The memory test uses the card icons to exercise all ten pairs. The Dash test uses deterministic lanes to check the 1,000 point threshold, normal speed, top speed and restart. These fixtures run in temporary browser profiles.

## Certificate verification

| Original | Evidence used |
| --- | --- |
| Ideathon 2026 | CSJM Innovation Foundation, CSJMU. The appreciation certificate explicitly gives 3rd Prize and dates the pitch to 25 April 2026. |
| उद्यमिता प्रोत्साहन सम्मान | CSJMU and Swadeshi Jagran Manch recognize entrepreneurial ideas and creative problem solving. The scan contains no date or explicit UP Uprise award. The résumé's UP Uprise entry stays separate. |
| Evolothon 1.0 | Evolotek participation, Team Samarpan, 5 July 2026. |
| SKP Sainik Public School | Full-stack web development internship, 5 December 2025 through 5 July 2026. |
| CSJMU × IBM BOB Hacks ’26 | Preliminary round participation, Team Samarpan, 25–31 July 2026. |
| KnowledgeBlitz | Four-week JavaScript and object-oriented programming internship, 1–31 August 2025. |

## Visual checks

The local screenshots under `qa/` capture separate browser runs. Camera position, lighting and dialogue vary by run. The files are excluded from the production bundle.

| Sequence | Frames |
| --- | --- |
| Studio and transformation | [Desk](qa/amiDesk.jpg) · [Hand](qa/press.jpg) · [Room changing](qa/unfold.jpg) · [Plaza](qa/garden.jpg) |
| Monument | [Group](qa/pioneers.jpg) · [Tesla](qa/inspect0.jpg) · [Ramanujan](qa/inspect1.jpg) · [Einstein](qa/inspect2.jpg) · [Lovelace](qa/inspect3.jpg) |
| Room interactions | [Book](qa/book.jpg) · [Gallery door](qa/hinge.jpg) · [Dream](qa/dream.jpg) |
| Outdoor interactions | [Sunset](qa/afterglow.jpg) · [Rabbit](qa/RabbitVisit.jpg) · [Duck](qa/DuckVisit.jpg) · [Dash](qa/dashBridge.jpg) |
| Railway | [Passenger](qa/passenger.jpg) · [Window](qa/windowSeat.jpg) · [Aerial](qa/aerialCam.jpg) |
| BEYOND AMANVERSE | [Chapter](qa/chapter.jpg) · [A.M.I.](qa/monologue.jpg) · [Closing shot](qa/end.jpg) · [Infinite Star](qa/limit.jpg) · [Collection](qa/legendary.jpg) |
| Phone emulation | [Studio](qa/welcome.jpg) · [Planet](qa/phonePlanet.jpg) · [Final chapter](qa/phoneVerse.jpg) |

## Scope and limits

- The playable character and bronze sculptures are stylized. The character uses rigged joints and authored head and hand animation. Clothing uses modeled folds and follows the rig.
- The project environments demonstrate product flows locally. Actual service access uses external links. The sky, distant city and aspirational planets are scenery.
- Verification uses Chrome with WebGL, desktop viewports and emulated phone touch. Physical devices, other browser engines, external application handoff and sustained hardware frame rates remain unmeasured.
- The production output is local. Separate browser cache entries hold the engine, WebGL renderer and character data. The largest JavaScript file is about 324 kB before compression. The gallery uses optimized previews and fetches large scans on inspection. Public assets include the résumé, portrait and certificate images.

