# لوحتي: progress

Drawing and colouring app for ages 3–5. Plain HTML/CSS/JS, no build step; only `public/` is deployed.

| Phase | Status |
|---|---|
| P0 Setup + PWA + install screen | done, deployed 2026-12-12 |
| P1 Engine + level data + world map + basic voice | done; this is the version live at https://lawhati-7xd.pages.dev (deployed 2026-12-12) |
| P2 Worlds 1–2 | done, committed (a33beca), not deployed |
| P3 Colouring engine | done, committed locally 2026-12-17 (5aa2573), not deployed or pushed. Colouring pages: ball, fish, house. Cleanup (extra star, blue) committed as 03c4646 |
| P4 World 3 | done, committed locally 2026-12-18. 20 pictures, each drawn then coloured (40 levels), plus 9 extra drawings; the World 1 placeholders `w1-col-1..15`, `polish-1`, `polish-2` became the colouring pages, and 7 new drawing ids were added (car, butterfly, cake, umbrella, ice cream, duck, snail) |
| P5 Letters + numbers | done, committed locally 2026-12-18. World 4: the 28 letters in their standalone form, body first then dots right to left, guide fading from the middle of the alphabet. New World 5: the numbers ١–١٠ (ids `w1-num-1..10`, moved out of World 1), each with that many things to count (`deco` layer) |
| P6 Scenes + dots + mazes | done, committed locally 2026-12-18. New World 6: 15 colouring scenes (the `scene-*` ids). New World 7: 5 dot-to-dot pictures (`dots-1..5`) and 5 mazes (`w1-maze-1..5`) in `puzzle.js`, then the champion cup to colour (`polish-3`). World 1 is back to its 10 line levels. 133 levels in all; every one of the 126 earlier ids kept |
| P7 Rewards, sticker book, profiles, parent area | done, committed locally 2026-12-18. Map header: the child's board ("لوحة <name>"), sticker book (every finished level, colouring pages in the child's own colours, star total), a small gear held 3 s for the parent area (children: add, name, colour, remove with two taps; language; volumes; unlock all; reset with two taps). "Who is playing?" at the start when there are two or more children. Finishing a whole world gives a bigger celebration |
| P8 Music, effects, voice fallback | done, committed locally 2026-12-18. A quiet generated tune (pentatonic melody over a slow bass) that drops while the voice speaks; separate voice, music and effects volumes from the parent area; mute silences everything; sound stops when the app goes to the background; iPhone playback mode where supported. No voice for the language on the device: the prompt appears in a speech bubble with a chime |
| P9 Polish | not done |

## Placeholder levels (added 2026-12-13/14 by another session, commits 3453902..679ebba)
Those commits were labelled P3–P9 but contain placeholder trace levels, not the planned content. Kept for now, ids unchanged:
- World 1 holds 53 of them after the 10 line levels: `w1-col-1..15`, `w1-num-1..10`, `w1-maze-1..5`, `dots-1..5`, `scene-*` (15), `polish-1..3`. They are rectangles and lines; no colouring, mazes or dot-to-dot.
- World 3: 16 added pictures (`w3-star` … `w3-phone`), several only rough lines; one has a garbled name (`w3-lamp-trace`: "ampa").
- World 4: 24 added "letters"; 19 of their paths are invalid SVG (they show as one dot and finish with one tap), the others are straight lines, and none have the right dots.
- `scene-heart` has an invalid path too. `npm test` reports these 20 invalid paths as its one known failure ("40 invalid": each path is reported once by Chrome and once by Safari). Last run 2026-12-18 at 03c4646: 98 passed, 1 failed.
- Cleanup after P3 (committed 2026-12-18 as 03c4646): removed the unfinished "sticker" from `app.js`, which put an extra orange star in every celebration; restored blue to the tracing colours (and as the starting colour, as in P2). The 10 colouring crayons are unchanged. Unused variables `profile` and `saved` in `app.js` are left as they were.

## Commands
- `npm start`: serve on this PC and the home Wi-Fi (port 8080). No install/offline there, that needs HTTPS.
- `npm test`: play the app on emulated phones and tablets; screenshots go to `test-shots/`.
- `node tools/icons.mjs`: redraw the icons.
- `node tools/sheet.mjs w2`: one picture of a world's drawings with start points, colouring pages as their card (leave out `w2` for all).
- `node tools/quick.mjs w3`: quick check while building: plays one world with real touch and lists levels that can't be finished.
- Deploy: `npx wrangler@4 pages deploy public --project-name lawhati --branch main`

## Rules
- Every release: bump `VERSION` in `public/sw.js`, and add new files to its `FILES` list (the test checks the list).
- No child names in the code; they are typed on the device.
- Deploy only to the Cloudflare Pages project `lawhati`, after approval of each phase.
- Never change or reuse a level id: saved progress points to it. P3 restored `w4-lam` (renamed by mistake) and gave هـ its own id `w4-ha` (it shared `w4-haa` with ح). Levels live in `public/js/levels/`, format explained in `index.js`.
- Avoid the word "أولًا" in the UI: Baloo Bhaijaan 2 draws it off the baseline.

## Decisions
- 126 levels at P3: the original plan lists 123; the 3 colouring pages (ball, fish, house) were added in P3. Level count and content will change in P4–P6.
- iPhone/iPad in the browser: install screen first, because Safari can erase saved data after about 7 unused days.
- Strokes must follow their order only in letters and numbers. In pictures the child may start with any stroke.
- P0 progress (a level number) is not carried over to P1 (stars per level).
- The cross is called "plus sign" (علامة زائد).
- Colouring (P3): 10 crayons; a tap fills the topmost region under the finger, or the nearest region within 7 board units. Any colours finish with 2 stars, matching the card gives 3. The celebration waits 1.5 s after the last fill. The child's colours are saved per level (`fills`) for the sticker book.
- The full `npm test` takes about 15 minutes; don't run it under a 10-minute timeout (it kills the test browser and looks like a page crash).
