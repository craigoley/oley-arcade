import { readFileSync } from "node:fs"
import { expect, test } from "vitest"

import { cardPictures, changesToSee, commitIn, PAGE_GAMES, SOURCES, versionOf } from "../e2e/play/fetch-game-plays"

const front = readFileSync("app/page.tsx", "utf8")

test("every card is compared with its game and its picture is named after the version it shows", () => {
  const cards = cardPictures(front)
  expect([...cards.keys()].sort()).toEqual([...SOURCES, ...PAGE_GAMES].map(({ title }) => title).sort())
  // Without the version nobody can tell whether the game changed since
  expect([...cards].filter(([, picture]) => commitIn(picture) === "").map(([title]) => title)).toEqual([])
})

test("a game without a repository is read from the page its card links to", () => {
  const links = new Map([...front.matchAll(/title: "([^"]+)",[^}]*?\burl:\s*"([^"]+)"/g)].map(([, title, url]) => [title, url]))
  expect(PAGE_GAMES.map(({ title, url }) => [title, url])).toEqual(PAGE_GAMES.map(({ title }) => [title, links.get(title)]))
})

test("the version of a page changes with its code and with nothing else on it", () => {
  const page = (code: string, words: string) => `<script src="/_next/static/chunks/${code}.js"></script><link href="/_next/static/css/a1.css"/>${words}`
  expect(versionOf(page("c3", "Day 1"))).toMatch(/^[0-9a-f]{7}$/)
  expect(versionOf(page("c3", "Day 2"))).toBe(versionOf(page("c3", "Day 1")))
  expect(versionOf(page("d4", "Day 1"))).not.toBe(versionOf(page("c3", "Day 1")))
  // A page that only asks whether the visitor is a person has no such files, and is no game
  expect(() => versionOf("<html>Checking your browser</html>")).toThrow()
})

test("a picture without a commit in its name gives none", () => {
  expect(commitIn("/screenshots/wild-trails-aa5ac6b.jpg")).toBe("aa5ac6b")
  expect(commitIn("/screenshots/gardening-tycoon-play.jpg")).toBe("")
})

test("only changes that a player can see or read about count", () => {
  expect(
    changesToSee([
      "feat(player): the player looks like a young naturalist (#367)\n\nbody",
      "fix(hud): keep the hud clear of the notch (#331)",
      "fix(audio): a falling boss has its own sound (#348)",
      "chore(plan): land pending edits of task files (#268)",
      "ci: bump the actions group (#282)",
    ]),
  ).toEqual(["feat(player): the player looks like a young naturalist (#367)", "fix(hud): keep the hud clear of the notch (#331)"])
})
