# OleyArcade: instructions for agents

The front page of the family's games at https://oleyarcade.com. One Next.js page, no server state, no accounts.

- **What to plan.** `plan/roadmap.md` has the goals, what is already built, and what only the owner decides.
- Use pnpm at the version `packageManager` pins, and Node 24. Never commit an npm or yarn lock file.
- Before a push, run `pnpm install --frozen-lockfile`, `npx tsc --noEmit`, `pnpm lint`, `pnpm test` and
  `pnpm build`. The tests are in `tests/`: a kind filter, Surprise me, the game of the day, and that every card has a
  picture and its own link. A change to one of those comes with its test.
- A game's card, link and screenshot live in `app/page.tsx`. `scripts/live-check.sh` reads that list and probes each entry
  every hour, so keep its format. Keep a screenshot in `public/screenshots/`, not on another host.
- **A card's picture.** Once a day `play.yml` compares each card with its game (`e2e/play/cards.play.ts`) and keeps new
  pictures on the branch `game-pictures`, cut to 640 by 400. Five games play themselves on GitHub, so their pictures come from
  their newest play. The other eight have no repository here. For those it reads the published page, and only when its code
  changed does a browser open the game once, go past the start screen and take one picture.
  To replace a picture, look at all of them for that game and take the one that shows it best:
  `curl -fO https://raw.githubusercontent.com/craigoley/oley-arcade/game-pictures/<name>.jpg`, with the names from
  `https://api.github.com/repos/craigoley/oley-arcade/contents/?ref=game-pictures`. Save it in `public/screenshots/` as
  `<game>-<version>.jpg`, with the seven digits from its name and without the number at the end. They say which version of the
  game the card shows, and a new name keeps old copies out of browsers. Point `screenshotUrl` at it and delete the old file.
  When the game changed but the card still fits, give the old picture the new digits instead.
  Read the card's texts too, and correct what is no longer true.
  A game that is new to the page gets a line in `SOURCES` or `PAGE_GAMES` in `e2e/play/fetch-game-plays.ts`.
- Work from a branch and open a pull request with an `Acceptance:` list of `grep:` or `unit test:` proofs. The Remudero fleet
  reviews it, posts the required `remudero-review` status and merges it once `verify` passes. The Claude review only comments.
- Dependabot's minor and patch updates merge themselves once the required checks pass.
- `pnpm play` walks through the built site in a real browser, by touch and by keyboard, and writes what it saw to
  `play-report/`: `report.json` and pictures. It takes under a minute. Run it when a change touches how the page looks or
  works, and look at the pictures. `play.yml` runs the same on GitHub, and the fleet can start it there at any time. It is
  not a required check, and it never opens a game.
- Never loosen a scan or a required check.
