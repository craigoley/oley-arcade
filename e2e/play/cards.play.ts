import { expect, test } from "@playwright/test"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { cardPictures, GAME_PLAYS_DIR, PAGE_GAMES, SOURCES, type GamePlays } from "./fetch-game-plays"
import { PlayRecorder } from "./recorder"

// Puts the picture on each card beside the same game as it plays today, so that the fleet sees when a card is out of date.
// Each new picture is saved exactly as a card needs it: 640 by 400 pixels, in play. play.yml puts them on the branch
// game-pictures, where a task can fetch one.

const MOST_PICTURES = 5
const MOST_CHANGES = 15
const plays = join(GAME_PLAYS_DIR, "plays.json")

test.use({ viewport: { width: 640, height: 400 } })

test("compares the cards with the games", async ({ page }) => {
  test.skip(!existsSync(plays), "the games' own plays were not fetched (e2e/play/fetch-game-plays.ts)")
  const { plays: games, unread } = JSON.parse(readFileSync(plays, "utf8")) as GamePlays
  const cards = cardPictures(readFileSync("app/page.tsx", "utf8"))
  const recorder = await PlayRecorder.start(page, "cards")
  const facts: Record<string, string | number | boolean> = {}

  const show = async (file: string, crop = { left: 0, top: 0, width: 1, height: 1 }) => {
    const data = readFileSync(file).toString("base64")
    await page.setContent(`<body style="margin:0;background:#000"><canvas width="640" height="400" style="display:block"></canvas>`)
    await page.evaluate(
      async ([source, { left, top, width, height }]) => {
        const picture = new Image()
        picture.src = `data:image/jpeg;base64,${source}`
        await picture.decode()
        let [w, h] = [picture.naturalWidth * width, picture.naturalHeight * height]
        const [x, y] = [picture.naturalWidth * left + w / 2, picture.naturalHeight * top + h / 2]
        // Cut to 16 by 10 around the middle, so nothing is stretched
        if (w / h > 1.6) w = h * 1.6
        else h = w / 1.6
        const pen = document.querySelector("canvas")!.getContext("2d")!
        pen.imageSmoothingQuality = "high"
        pen.drawImage(picture, x - w / 2, y - h / 2, w, h, 0, 0, 640, 400)
      },
      [data, crop] as const,
    )
  }

  for (const { title, commit, cardCommit, changes, pictures } of games) {
    const behind = cardCommit === "" ? "unknown, because its picture names no commit" : changes.length
    facts[`${title}: changes to the game since the picture on its card`] = behind
    if (behind === 0) continue
    for (const change of changes.slice(0, MOST_CHANGES)) recorder.saw(`${title} changed: ${change}`)
    await show(join("public", cards.get(title)!))
    await recorder.shot(`${title} on its card`)
    const { crop } = [...SOURCES, ...PAGE_GAMES].find((source) => source.title === title)!
    // Spread over the whole play, because later pictures show more of a game
    const step = Math.max(1, pictures.length / MOST_PICTURES)
    for (let at = 0; at < pictures.length; at += step) {
      await show(pictures[Math.floor(at)], crop)
      await recorder.shot(`${title} ${commit.slice(0, 7)} ${Math.floor(at) + 1}`)
    }
  }
  if (unread.length > 0) facts["games that could not be compared"] = unread.join(", ")
  const outcome = `compared ${games.length} cards with their games. A card must show its game as it looks today; see "A card shows its game as it is" in plan/roadmap.md`
  const session = await recorder.finish({ outcome, finished: true, facts })
  expect(session.crashes).toEqual([])
})
