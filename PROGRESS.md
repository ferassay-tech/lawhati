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
| Release | 2026-12-18: P4–P9 published to https://lawhati-7xd.pages.dev, replacing P1 |
| P9 Polish | done, committed locally 2026-12-18 (see "Last full test" below). Overlays are labelled dialogs with focus on their close button, stickers and puzzles carry their names, reduced motion is respected (the gear still shows its hold), the test suite covers puzzles, profiles, parents, the voice fallback and every screen size |

## Content (133 levels in 7 worlds, all original art)
| World | Levels |
|---|---|
| 1 Lines | 10 |
| 2 Shapes | 10 |
| 3 Pictures | 49: 20 pictures drawn then coloured, plus 9 extra drawings |
| 4 Letters | 28 standalone letters, body then dots; the guide fades from the middle of the alphabet |
| 5 Numbers | 10: ١–١٠, each with that many things to count |
| 6 Scenes | 15 colouring scenes |
| 7 Dots and mazes | 5 dot-to-dot, 5 mazes, then the champion cup to colour |

History: commits 3453902..679ebba (another session, 2026-12-13/14) added placeholder levels with these ids; P4–P6 replaced them all with real content. Every one of the 126 ids is kept (some moved to the world they belong to), plus 7 new drawing ids in World 3. Saved stars point to ids, so they carry over. The 20 invalid paths reported earlier are gone.

## Last full test
2026-12-18, P9: `npm test`: 133 checks, all passed (Chrome with real touch on 6 screen sizes, plus Safari's engine). Every one of the 133 levels was finished by simulated touch with 3 stars. The run before it found maze 1 could be solved by dragging straight at the flower; it was redesigned to need one real choice.

## Commands
- `npm start`: serve on this PC and the home Wi-Fi (port 8080). No install/offline there, that needs HTTPS.
- `npm test`: play the app on emulated phones and tablets; screenshots go to `test-shots/`.
- `node tools/icons.mjs`: redraw the icons.
- `node tools/sheet.mjs w2`: one picture of a world's drawings with start points, colouring pages as their card (leave out `w2` for all).
- `node tools/quick.mjs w3`: quick check while building: plays one world with real touch and lists levels that can't be finished.
- `node tools/greedy.mjs`: checks that no maze can be solved by dragging straight at the goal.
- `node tools/shot.mjs w1-maze-3 [x,y …]`: screenshot one level on a phone, optionally after taps on the board.
- Deploy: automatic. Every push to `main` on GitHub runs `.github/workflows/deploy.yml`, which checks the offline list (`node tools/check-files.mjs`) and publishes `public/` to the Cloudflare Pages project `lawhati` (https://lawhati-7xd.pages.dev). No build step. By hand, if ever needed: `npx wrangler@4 pages deploy public --project-name lawhati --branch main`.
- Repository: private GitHub repo `ferassay-tech/lawhati`, production branch `main`.

## Rules
- Every release: bump `VERSION` in `public/sw.js`, and add new files to its `FILES` list (the test checks the list).
- No child names in the code; they are typed on the device.
- Deploy only to the Cloudflare Pages project `lawhati`. Pushing to `main` publishes: push only approved work.
- The Pages project was made by direct upload, which Cloudflare cannot link to Git; that is why a GitHub Actions workflow deploys it (secret `CLOUDFLARE_API_TOKEN`, variable `CLOUDFLARE_ACCOUNT_ID`).
- Never change or reuse a level id: saved progress points to it. P3 restored `w4-lam` (renamed by mistake) and gave هـ its own id `w4-ha` (it shared `w4-haa` with ح). Levels live in `public/js/levels/`, format explained in `index.js`.
- Avoid the word "أولًا" in the UI: Baloo Bhaijaan 2 draws it off the baseline.

## Decisions
- 133 levels: the plan's 123, plus the 3 colouring pages added in P3, plus 7 drawing steps so every World 3 picture is drawn before it is coloured.
- Dot-to-dot titles are numbered (نقاط ١…) so the picture stays a surprise; its name is spoken when it appears.
- Mazes: the character follows the finger in small steps and stops at walls; there is no way to lose.
- Parent area: the gear is small on purpose and must be held 3 s; anything that deletes needs a second tap within 4 s.
- No voice for the language on the device: prompts show in a speech bubble with a chime.
- iPhone/iPad in the browser: install screen first, because Safari can erase saved data after about 7 unused days.
- Strokes must follow their order only in letters and numbers. In pictures the child may start with any stroke.
- P0 progress (a level number) is not carried over to P1 (stars per level).
- The cross is called "plus sign" (علامة زائد).
- Colouring (P3): 10 crayons; a tap fills the topmost region under the finger, or the nearest region within 7 board units. Any colours finish with 2 stars, matching the card gives 3. The celebration waits 1.5 s after the last fill. The child's colours are saved per level (`fills`) for the sticker book.
- The full `npm test` takes about 15 minutes; don't run it under a 10-minute timeout (it kills the test browser and looks like a page crash).
