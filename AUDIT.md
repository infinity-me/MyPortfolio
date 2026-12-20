# AMANVERSE acceptance review

Scope follows the original portfolio brief and the follow-up request. The résumé supplied the content. It did not define application behavior.

| Requirement | Finding in the original project | Result in this build |
| --- | --- | --- |
| Open in a professional’s room | The landing screen showed the island. A flat dialog displayed a finished search. | The visitor sits at a desk in a furnished WebGL studio overlooking a city. Drag for a complete orbit. The overlay clears during exploration, and Reset view restores the original composition. |
| Search the full name and press Enter | No typing, key travel or cinematic camera | The camera moves over the shoulder while the name appears on a monitor texture, cuts to the hand pressing a modeled key, then follows the load indicator. |
| Transform the room around the visitor | The old Enter button hid a dialog and jumped to a new camera position. | Furniture separates into moving parts, the visitor stands, buildings and the statue rise and camera control passes to the player. A warm flash bridges the two scenes. The sequence can be skipped and replayed. |
| Third-person gameplay | Only orbit controls worked. | Camera-relative walk, run, jump, keyboard, touch stick, drag, pinch, zoom, proximity prompts, object collisions, pathfinding and fast travel. The collision shapes approximate the artwork. The character cannot enter every background prop or the distant skyline. |
| Human movement | No playable human | Joint positions sampled from six animated humanoid clips drive an articulated character. Seated typing and keypress poses are authored separately. The character is stylized with visible modeled joints. Photoreal anatomy, facial performance and cloth simulation are outside the visual fidelity achieved here. |
| Statue based on Aman’s appearance | A photo plane on a box and sphere | The monument uses a 3D face mesh extracted locally from the supplied front portrait, sculpted hair and facial hair, a collared shirt, sunglasses, crossed legs, cargo pockets, sneakers, the branded laptop and a marble base. Meet Aman provides four inspection views. The facial mesh comes from the front portrait. The new photograph guided the pose and clothing. |
| Skills as roads, projects as buildings | Two labels and largely identical blocks on a small disk | Seven signed skill roads lead to distinct buildings on a 140-unit-wide island with connected ring paths, trees, gardens, lamps, benches, water and a distant city. The central monument represents identity, trees carry each stack and exhibits show how the products work. |
| Trees, wind, portal and entry | Generic octahedrons moved in a ring. The doors never opened. | On approach, use the action button or E. Paired doors pivot, the visitor reaches and steps inside, and project-specific symbols spiral off nearby trees into the doorway. |
| Explore every project | A door click displayed a text panel. | Seven independently navigable themed spaces contain three interactive exhibits each, with guided walking, progress markers, return gates and source or product links. Examples demonstrate workflows locally. They do not process real payments, bookings or other live data. |
| Music and effects | Three continuous tones and a mute button that could be overridden by entry | A procedural music loop varies with the destination. Keyboard, footsteps, door and transition cues share the audio control. Sound begins with a gesture and respects an explicit mute. |
| Existing portfolio features | Résumé, email, seven summaries, URLs and orbit view worked. | Retained these and added GitHub, LinkedIn, the biography, mobile controls and an aerial camera. Project links use the supplied destinations. The four updated primary sites responded successfully during the verification run. |

## Current iteration

[Implementation and evidence](PROGRESS.md) covers the reversible opening, finger contact and handoff, room interactions, six original certificates, Hall of Achievements, campus, canal and rail loop, accessible contact controls, project URLs, adaptive audio, multi-scale planet and return tests.

### Further checks and remaining limits

| Area | Working | Limits |
| --- | --- | --- |
| Studio | Pillow sleep and wake, dream tunnel, bookshelf pickup and return, chapter navigation, page turns, physical door, lamp, curtains, mug, headphones, plant and project previews | The book uses an overlaid 3D reading scene. The hand poses, walking paths and transitions are authored. Some shoulder, wrist and furniture contacts can intersect at close range. |
| Personal history | Six certificate originals, four timeline stations, project case studies and links | No project screenshots or event images were fabricated. The timeline uses text where source images were unavailable. |
| World | Variable road lengths and paths, bridges, pond, lookout, rail stations, seating, five fruit types and six animals | The daylight change is tied to the lookout. Animals use short local paths and reactions. Wildlife is observed at a distance. City traffic and weather are limited. |
| City tour | Four stations, five cameras, automatic walking and boarding, captions, opt-in narration, a complete ride and return to play | The train uses one elevated circuit. Spoken narration depends on browser and system voices. |
| A.M.I. | Five-step friendship, decline and reinvite, autonomous following, guided travel, local answers, LED settings and space dialogue | Replies use local rules. Voice availability depends on browser speech synthesis. The robot follows procedural constraints and may pass through scenery. |
| Games | Legal chess via chess.js, PGN resume, difficulty settings, lane running, memory and tic-tac-toe | The chess opponent uses a small move search. Scores persist locally. Only chess offers full match resume. |
| Discovery | Twenty definitions and their triggers, local dates, emblems, journal and reset. The final award and postcard were tested with a prepared profile | Individual gameplay tests cover representative behaviors. Earning every medal from an empty save in one uninterrupted run remains unverified. |
| Space | Continuous camera zoom, delayed text, companion, constellation, optional star, replay, contact, sound and two final actions | The planet uses an overhead render of the island for the distant surface. Future worlds are scenery. Reduced motion goes directly to the final text. |

## Verification

Chrome tests cover the intro timeline, a real-time run, building selection from the aerial view, the monument, all seven entrances and return paths, all 21 exhibit interactions and the project link targets. Touch testing uses Chrome emulation at 390 × 844. Physical mobile hardware and other browser engines were not tested. The production build is served locally. No public deployment was made.
