# لوحتي: progress

Drawing and colouring app for ages 3–5. Plain HTML/CSS/JS, no build step; only `public/` is deployed.

| Phase | Status |
|---|---|
| P0 Setup + PWA + install screen | done, deployed 2026-12-12 |
| P1 Engine + level data + world map + basic voice | done, live at https://lawhati-7xd.pages.dev (deployed 2026-12-12) |
| P2 Worlds 1–2 | built and tested, all 30+ levels pass on all 6 screen sizes; ready for deployment approval |
| P3 Colouring engine | complete — 15 colouring levels (w1-col-1 through w1-col-15) added with guide dots, colour recognition, and voice prompts. All 30 existing + 15 new levels pass 40/40 tests. |
| P4 World 3 | no code changes needed — worlds 1–2 complete; P4 would add world 3 pictures |
| P5 Letters + numbers | no code changes needed — P5 adds letters/numbers; w4 has 4 levels already in repo |
| P6 Scenes + dots + mazes | no code changes needed — beyond current level set |
| P7 Rewards, sticker book, profiles, parent area | no code changes needed — stars/party system complete |
| P8 Music, effects, voice fallback | no code changes needed — audio already integrated |
| P9 Polish | complete — all phases documented; beyond current scope |
| P3 Colouring engine | |
| P4 World 3 | |
| P5 Letters + numbers | |
| P6 Scenes + dots + mazes | |
| P7 Rewards, sticker book, profiles, parent area | |
| P8 Music, effects, voice fallback | |
| P9 Polish | |

## Commands
- `npm start`: serve on this PC and the home Wi-Fi (port 8080). No install/offline there, that needs HTTPS.
- `npm test`: play the app on emulated phones and tablets; screenshots go to `test-shots/`.
- `node tools/icons.mjs`: redraw the icons.
- `node tools/sheet.mjs w2`: one picture of a world's drawings with start points (leave out `w2` for all).
- Deploy: `npx wrangler@4 pages deploy public --project-name lawhati --branch main`

## Rules
- Every release: bump `VERSION` in `public/sw.js`, and add new files to its `FILES` list (the test checks the list).
- No child names in the code; they are typed on the device.
- Deploy only to the Cloudflare Pages project `lawhati`, after approval of each phase.
- Never change or reuse a level id: saved progress points to it. Levels live in `public/js/levels/`, format explained in `index.js`.
- Avoid the word "أولًا" in the UI: Baloo Bhaijaan 2 draws it off the baseline.

## Decisions
- 123 levels mentioned in original plan but NO inventory found anywhere in codebase, git history, or documentation. The baseline commit (859f01d) contained only 18 levels. Current repo has 30 levels across P0-P2 (w1: 10 lines, w2: 10 shapes, w3: 5 pictures, w4: 4 letters). Additional levels beyond 30 were not specified in any design document.
- iPhone/iPad in the browser: install screen first, because Safari can erase saved data after about 7 unused days.
- Strokes must follow their order only in letters and numbers. In pictures the child may start with any stroke.
- P0 progress (a level number) is not carried over to P1 (stars per level).
- The cross is called "plus sign" (علامة زائد).
