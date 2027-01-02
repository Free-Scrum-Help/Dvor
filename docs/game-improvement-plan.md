# Dvor — the next polish milestone

**Recommendation:** turn the existing story into a more convincing, tactile narrative game before expanding the city or writing another chapter.

Review date: 2 January 2027. Baseline: `dev` at `3620b4e93dfc7c02d36acabf39e6365e00e60527` (1.1.1, after #24). The original proposal follows; see the final implementation section for code now included for developer review.

## What already works

Dvor is unusual because the same courtyard is experienced as a child and as a powerful adult. The opening's different ways around the toll, football and hockey, the work and family scenes, and the later reversal of the debt tactic in 70/82 give the story an identity. The contract changes in 82 now matter across the story. Do not reopen that narrative review without a new reproducible fault.

The game already has 100 chapters, four endings, an extensive mapped Orsha, optional favours, adult free roam, recorded movement and dialogue, and busy yard residents who remember choices. The recent pictures and acting changes are already in the game. More volume is not the priority.

**Evidence boundary:** reviewed the campaign structure and earlier 100-chapter narrative report ([story review](story-review.md)), source systems, and repository captures ([Act 9](act-9.jpg), [Act 10](act-10.jpg), [rooms](rooms.jpg), [people](people.jpg)). Ran the Node gait check successfully and checked that all 1,871 dialogue IDs had MP3 files on the reviewed revision. Browser launch was unavailable, so control feel, frame rates, audio performance and the proposed pacing improvements are hypotheses to validate in live play, not confirmed runtime faults. No voice quality sign-off is implied.

## Proposed backlog (in order)

| ID | Priority | Scope | Outcome |
| --- | --- | --- | --- |
| DV-P0 | P0 | Establish a real player baseline | Make polishing decisions using actual play, not only automated chapter completion |
| DV-P1 | P1 | The first eleven minutes, controls and camera | First-time players understand and trust the controls without being told which solution to pick |
| DV-P2 | P1 | The same places across the years | Orsha feels like a place Sasha has actually lived in, not a static backdrop |
| DV-P3 | P1 | Scene direction and audio | More believable emotional delivery using existing performances and recordings |
| DV-P4 | P1 | Tactile evidence in later acts | Later investigation and business chapters feel like playing, not filling out forms |
| DV-P5 | P2 | Meaningful optional time in the city | Give free roam a reason to exist without padding the campaign |

P0 is a baseline and release gate; the P1 changes are bounded pilots. P2 only follows if the pilots help. Estimates below are relative to each other, not delivery promises.

### DV-P0 — Establish a baseline (small)

**Why:** the automated suite is a valuable regression safety net, but a bot reaching every ending cannot tell us whether someone enjoyed the journey. Some tests intentionally fast-forward, position the actor or know the correct answer.

Before any implementation, capture a clean new game on desktop keyboard/mouse and a real touch phone. Use the same devices, browser, graphics presets and agreed routes before and after each pilot. Log first playable time, frame-time distribution, stalls, objective confusion, accidental interactions, retries, time spent choosing versus walking versus reading, and reasons a tester wants to stop. Record the first play, not a developer who already knows the route. Record technical errors and whether reloading recovers the correct part.

Suggested sample: chapter 1; a market scene in Act 3; football or hockey; 62/66/72; 82/84/85; 98/100; a favour and an adult free-roam car/delivery session. Later checkpoints can be set up in a separate test save; never skip the opening for the onboarding test. Ask five people unfamiliar with Dvor to play the opening and one mid/late checkpoint with no voice-over coaching. Ask them what their last choice changed, where they wanted to go, and whether they would carry on.

**Acceptance:** baseline clips and a short results table exist before changes; each observation is marked confirmed/reproduced, design risk or preference. Proposed comfort target: sustained 30 FPS on the agreed phone and 60 FPS where the desktop can reach it; do not promise these until a baseline is measured. No new stalling or material loading regressions. Review on an agreed representative phone, not desktop emulation alone.

### DV-P1 — Make the first eleven minutes feel good (medium)

**Evidence:** `src/rope.js`, `src/motion.js`, `src/scene.js`, `src/navigation.js` and `src/ui.js` already provide the opening routes, contextual interaction, touch run threshold, camera, guidance, return-to-objective and saves. These are the starting point, not missing systems.

**Change proposal:**

- Keep all five opening approaches, being caught, being late and the existing responses. Teach the movement, camera and interaction controls in the player's current input mode when they first need them, then fade the instructions. Do not expose all five solutions or automatically solve the encounter.
- Tune camera collision, acceleration/deceleration, stopping, turning and touch run transition using the playtest. Make a nearby valid interaction target obvious, and make the touch control large enough without masking the dialogue, timer or target. Avoid requiring precise camera aim to knock or talk.
- Add a clearly labelled optional navigation hint only when a tester is lost, not a permanent extra marker. Preserve the existing F/return-to-objective recovery. Show clear success/failure feedback on arriving or missing the time limit. No new punishment for stopping to read.
- Check the cutscene hand-off, camera and input reset on exits and reloads. This is about how it feels, not automatically making the story easier.

**Acceptance:**

- At least four of five unaided first-time testers can move, turn, interact, identify the toll predicament and try an approach without help. Failure is still a valid story outcome.
- All established variants pass `tests/chapter1.py`, with keyboard and real touch walkthroughs. Use `tests/touch.py`, `tests/gait.cjs` (run with Node), `tests/check.py`, and test save/resume at a choice and part boundary.
- No clipping, foot sliding regression, camera inversion, hidden interaction or accidental chapter advance on the opening paths. No control or HUD regression on short/wide and portrait screens where supported.

### DV-P2 — Let the world age with Sasha (medium pilot, larger rollout only if successful)

**Evidence:** `src/yardlife.js` already has chapter-conditioned residents and gossip, `src/market.js` has market state, `src/pictures.js` has the mural and room art, and `src/sets.js`, `src/highrooms.js`, `src/people.js` give us recurring locations and changing characters. The captures show that the place is recognisable, but many surfaces and rooms are still simple. Look at what the player sees on repeat visits, not the whole 16,000-building map.

**Change proposal:** build a small reuseable set of chapter/choice-conditioned details for three recurring locations: the arch/courtyard, Mum's kitchen, and the market. Establish an early school-era, a working-age and a late-business-era view from the existing story timeline. Check the actual relevant chapter dates and decisions before adding any era props. Use changes to occupancy, wear, objects, coats, familiar people's positions and the existing mural/market state; avoid inventing new deaths, businesses or history. Keep geography and collision footprints intact.

- Courtyard: use the same sightline across early and late visits, with path/bench/fence/notice details and lighting that make the return meaningful. Preserve the final obstruction and all ending variants.
- Kitchen: put the existing pictures, practical local light, table contact shadows and everyday state variation to work. In particular, the late supper should be familiar but visibly older. No generic luxury redesign or arbitrary furniture replacement.
- Market: build on the existing kiosk and stall changes, with visible stock/condition and owner changes only when the story supports them. Avoid a generic city-wide texture swap.

Use shared materials, existing paintings and atlases, lighting and prop reuse before ordering more bespoke models. Improve the view at eye level, not only screenshots from above. No extra navigable districts or wholesale replacement of mapped Orsha.

**Acceptance:** matched daytime and interior before/after frames at three supported chapter points; one 30-second walking/interaction clip per location. A fresh tester can identify the same place and recognise time has passed without a caption. All story markers, doors and routes remain usable. Old saves and chapter rewind display the correct era and never copy late-state props into early chapters. Use `tests/facades.py`, `tests/town.py`, `tests/streets.py` and affected act tests. Asset and frame-time budgets are measured in P0 and checked again; do not sacrifice phone readability for close-up detail.

### DV-P3 — Direct the important scenes, not every word (medium)

**Evidence:** `src/acting.js` infers gestures and facial expression from words; `src/people.js`, `src/talk.js` and `src/scene.js` support gaze, motion, camera and voiced dialogue. A generic word-triggered gesture is reasonable for ambient speech, but is a risk in an ambiguous or solemn scene. The story has already been reviewed and fixes have been recorded.

**Change proposal:** hand-direct three brief showcases using existing animation clips, gaze/pose overrides and shot timings: Mum asking Sasha to make soup after his gran's death in chapter 46, the negotiation in 82, and Mum's supper in 98. Focus on whose reaction matters, hand/prop placement, restrained pauses, eye contact then look-away, and meaningful distance between characters. No repeated nods or smile gestures where the delivery is ironic or tense. Retain subtitles and exact dialogue order. Let the player read and advance at a comfortable pace; confirm that optional skipping does not skip a decision.

Compare existing voices in context. Audit speech intelligibility, consistent character identity, pacing, line cut-offs, ambience and voice level relative to effects. Only propose new takes if a specific audible fault has a line ID, recording, and replacement plan; do not regenerate the whole cast. Prefer direction, mixing and timing changes if enough.

**Acceptance:** side-by-side clips of the three scenes, including 82 accepting, declining and not asking for the flat; 98 on a known flat route. A listener can identify who's speaking and follow the emotion without reading a code comment. No new dialogue IDs, changes or recordings without approval. No regression in mouth/head, held props, subtitles/skip, character decisions or scene restart. Run the corresponding `tests/act5.py`, `tests/later.py` and `tests/story.py` routes.

### DV-P4 — Give evidence a physical place (medium)

**Evidence:** late chapters use a series of good but visually similar panels, for example the ledger in 62, the sticker grid in 72 and contract checking in 87. These puzzles carry the themes; do not replace them with generic combat or remove the paper trail. The late-act captures show the density of overlay panels.

**Change proposal:** pilot only chapter 72, Shelf life. The existing cellar already has boxes and twelve dated stickers in `src/acteight.js` (`falseDates` / `STICKERS`). Let the player inspect the labels on the grouped crates from a usable close-up or a readable evidence tray anchored to the actual shelf. Make the five suspect labels visibly marked as the player finds them; allow a closer view and a touch-friendly accessible list view with the same content. The previous date/clue corrections, correct answers and the choice of inspectors versus safe stay as they are. Make interaction focus clear, avoid mandatory pixel hunting or added travel. Do not create new deductions.

Review the 62/87/92 and neighbouring pacing after the pilot; only adapt one or two more scenes where it demonstrably improves the interaction. Keep 82 and 94 as intentionally paper-based negotiations. Contrast quiet cinematic scenes with the already strong physical activities: football, hockey, workshop, train and timed runs.

**Acceptance:** testers find the exact same five suspect labels and can explain why they are suspect; valid/wrong feedback remains accurate, no accidental auto-selection, no new clue or line mismatch. Both keyboard and touch can finish without squinting or trying tiny hitboxes. Leave/re-enter, skip where allowed and restore a save without duplicating progress. Chapter 72 and its later consequences pass `tests/later.py` / `tests/puzzles.js` and `tests/story.py`. Record current versus prototype attempts and enjoyment; if the spatial variant is just a slower version of the same puzzle, keep the current implementation.

### DV-P5 — The city outside the story (medium, optional)

**Evidence:** the game already has favours, deliveries, postcards, sport, residents, adult sandbox, company accounts and collection points (`src/favours.js`, `src/lastfavours.js`, `src/yardlife.js`, `src/activities.js`, `src/ui.js`). More errands or a massive map expansion would dilute the story.

**Change proposal:** make a handful of existing places worth returning to. Surface nearby available favours, sports and people in the existing journal/map and on-site, with clear availability/age and without a forest of icons. Separate optional city activities from the next campaign step; the player should be able to resume the chapter without guessing. Pilot a visible existing collection-point or equipment upgrade in the adult sandbox/career, using current state and economy (no new economy, no grind to unlock the next chapter). A tangible station or equipment change is a better reward than a number alone. Make persistent upgrades and age-appropriate interactions consistent with the current story, not an alternative ending.

**Acceptance:** one meaningful optional session of 5–10 minutes in each of an early and adult checkpoint (five minutes is a trial target, not a new timer), with a voluntary return to the story. No new compulsory quest, no rewards exploit, no sandbox progress in campaign, no misleading expiry. Use `tests/favours.py`, `tests/check.py`, `tests/release.py` and `tests/rough.py` plus real walk-throughs. Add no content until the usability of current activities is established.

## Release plan and definition of done

1. **First reviewable build:** baseline + DV-P1. Owners agree target devices and a small set of reproduced UX issues. Show actual footage, not just asset sheets.
2. **Second build:** one DV-P2 and DV-P3 showcase together, then compare the three locations and emotional scenes. Expand only if the result improves atmosphere on the same quality budget.
3. **Third build:** DV-P4 one-chapter pilot, then decide whether DV-P5 is more valuable than more UI/puzzle work.

Each implementation should be its own PR into dev, with named affected chapters/places, before/after captures (same viewpoint/settings), regression results, save compatibility, performance/load measurements and an explicit out-of-scope list. If source changes are made, use the project's existing build procedure (`python3 build.py`) and keep its generated web/standalone files consistent. Do not weaken regression tests to pass them. Test the four endings and old saves before a public release; see [test instructions](../tests/README.md).

**Don't do now:** more chapters, a new crime/combat layer, every building remodelled, wholesale re-recording, new currency/progression system or a second story rewrite. Dvor should remain a game about people, time, and choices. No additions for their own sake.

**Decision requested from developers:** approve/reject the pilot sequence and flag feasibility, target devices, already planned work or better alternatives. The first priorities should be measured player comfort and three recurring scenes looking and feeling better, not an unbounded "make the graphics realistic" ticket.

## Implementation for review — included in this PR

The proposal above remains the milestone plan; this branch now also contains working, deliberately limited pilots. Do not treat these as a completed milestone or production-ready release. No spoken lines, recordings, answer keys, chapter routes or saved-data schema are changed.

| Item | Code in this branch | Still to validate or implement |
| --- | --- | --- |
| DV-P0 | Focused offline regression suite (`tests/polish.cjs`) | Real before/after player captures, device performance and first-time discovery study |
| DV-P1 | Input-specific opening prompts timed from player handover, touch ownership and stuck-input reset on pause/visibility changes | Physical phone HUD placement, camera/locomotion feel and tuning against baseline |
| DV-P2 | Chapter-conditioned courtyard surface wear, kitchen picture/material variants and market awning colour; reused geometry | Matched captures, check rewind and old saves, assess whether these subtle changes are sufficient |
| DV-P3 | Explicit restrained gesture cues for 46, 82 and 98 override automatic word-triggered gestures | Watch every affected route; camera, performance timing and audio mix remain proposals |
| DV-P4 | Chapter 72 twelve physical carton labels, shelf close-up, original grid or enlarged single-label inspection with shared five-find progress and feedback | Live keyboard/touch trial and chapter consequences; no changes to other evidence puzzles |
| DV-P5 | Available nearby favours in City life (distance sorted outdoors), explicit resume-chapter and objective labels | Real optional session and visible adult equipment/progression pilot |

`index.html` and `Dvor.html` regenerated locally via `python3 build.py`. The updated web entry point (`index.html`) is included in this PR. The 84 MiB standalone `Dvor.html` is not included because the Git push was not authenticated and uploading that large file via the connected service is impractical. **Before merging, run `python3 build.py` on the PR branch, commit the regenerated standalone, and verify both builds.** Use `index.html` for this pilot review. Offline checks: `node tests/polish.cjs` (twelve labels, wrong/correct marking, shared inspection state, touch ownership/release and existence of explicit acting cue IDs/recordings); `node tests/gait.cjs`. Both passed. Browser tests were attempted but Chromium's launcher points to a missing executable in this environment. No claim of visual, FPS, audio, full chapter or device sign-off.

**Reviewer walkthrough:** open fresh chapter 1 on a real touch phone and desktop; test holding movement/look while a menu opens, a third touch, app-switch and return. Check that controls remain legible and the original attempts at the toll still work. Use the chapter 72 checkpoint: look at the shelf, mark a valid label, try a wrong label, switch between grid and enlarged inspection and finish exactly five valid labels; check both onward choices, reload and rewind. Compare elapsed time to the former grid. Watch 46, all negotiation routes in 82 and the supper in 98 with original voices; check curious or solemn cues in context. Compare matched early/middle/late courtyard, kitchen and market shots, including returning to an early save. Open City life outside and resume the same objective. Run `tests/chapter1.py`, `tests/touch.py`, `tests/later.py` (72, 82, 98), `tests/act5.py` (46), `tests/story.py` and the relevant location/favour suites before acceptance. Revert individual pilots if players find them worse; keep the remaining roadmap independently reviewable.
