# OleyArcade: instructions for agents

The front page of the family's games at https://oleyarcade.com. One Next.js page, no server state, no accounts.

- **What to plan.** `plan/roadmap.md` has the goals, what is already built, and what only the owner decides.
- Use pnpm at the version `packageManager` pins, and Node 24. Never commit an npm or yarn lock file.
- Before a push, run `pnpm install --frozen-lockfile`, `npx tsc --noEmit`, `pnpm lint`, `pnpm test` and
  `pnpm build`. The tests are in `tests/`: a kind filter, Surprise me, the game of the day, and that every card has a
  picture and its own link. A change to one of those comes with its test.
- A game's card, link and screenshot live in `app/page.tsx`. `scripts/live-check.sh` reads that list and probes each entry
  every hour, so keep its format. Keep a screenshot in `public/screenshots/`, not on another host.
- Work from a branch and open a pull request with an `Acceptance:` list of `grep:` or `unit test:` proofs. The Remudero fleet
  reviews it, posts the required `remudero-review` status and merges it once `verify` passes. The Claude review only comments.
- Dependabot's minor and patch updates merge themselves once the required checks pass.
- `pnpm play` walks through the built site in a real browser, by touch and by keyboard, and writes what it saw to
  `play-report/`: `report.json` and pictures. It takes under a minute. Run it when a change touches how the page looks or
  works, and look at the pictures. `play.yml` runs the same on GitHub, and the fleet can start it there at any time. It is
  not a required check, and it never opens a game.
- Never loosen a scan or a required check.
