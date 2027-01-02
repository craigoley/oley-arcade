import { chromium, type Page } from "@playwright/test"
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import type { PlayReport } from "./recorder"

// Gets what each game looks like today, and whether it changed since the picture on its card: from the newest play of a
// game that plays itself on GitHub, and from the published page of a game that has no repository. cards.play.ts then puts
// the card's picture beside the game of today. Needs `gh` with a token, so it runs in play.yml.
// A game that can't be read is written down and never stops the others.
//
//   node e2e/play/fetch-game-plays.ts

export const GAME_PLAYS_DIR = "game-plays"

/** The part of a picture that fills the card, in shares of its width and height. The card is 16 by 10. */
type Crop = { left: number; top: number; width: number; height: number }

/** What a card shows of a game: pictures a player took in play, and the part of each that fills the card. */
export interface GameSource {
  title: string
  repo: string
  /** Matches the caption of a picture worth showing: play, and no menu, start screen or end screen. */
  moments: RegExp
  crop: Crop
}

export const SOURCES: GameSource[] = [
  { title: "Rogue Descent", repo: "rogue-descent", moments: /^(the boss of|a fight on)/, crop: { left: 0.12, top: 0.12, width: 0.76, height: 0.76 } },
  { title: "Neon Drift", repo: "neon-drift", moments: /^(?!zen).* after \d+ seconds/i, crop: { left: 0, top: 0, width: 1, height: 1 } },
  { title: "Word Isles", repo: "v0-word-archipelago", moments: /^first word picked/, crop: { left: 0.275, top: 0.2, width: 0.45, height: 0.45 } },
  { title: "Wild Trails", repo: "wild-trails", moments: /^(about to catch|the first try|after a minute)/, crop: { left: 0.12, top: 0.34, width: 0.55, height: 0.55 } },
  { title: "Wreckterra", repo: "wreckterra", moments: /the match after/, crop: { left: 0, top: 0, width: 1, height: 1 } },
]

export interface GamePlay {
  title: string
  /** The commit that was played, or the version of the page (versionOf). */
  commit: string
  /** The commit or version in the name of the card's picture, or "" when the name holds none. */
  cardCommit: string
  /** The features and fixes since the card's picture, newest first. */
  changes: string[]
  /** Pictures of the game in play, as paths from the root of the repository. */
  pictures: string[]
}

export interface GamePlays {
  plays: GamePlay[]
  /** Games whose play or changes could not be read, each with the reason. */
  unread: string[]
}

/** The card's picture for each title, read from the page's own list. */
export const cardPictures = (page: string): Map<string, string> =>
  new Map([...page.matchAll(/title: "([^"]+)",[^}]*?screenshotUrl:\s*"([^"]+)"/g)].map(([, title, picture]) => [title, picture]))

/** A picture is named after the game's commit that it shows, such as wild-trails-aa5ac6b.jpg. */
export const commitIn = (picture: string): string => /-([0-9a-f]{7,40})\.jpg$/.exec(picture)?.[1] ?? ""

/** Keeps what a player could see or read about, and drops sound, network, build, test and plan work. */
export const changesToSee = (messages: string[]): string[] =>
  messages
    .map((message) => message.split("\n")[0])
    .filter((title) => /^(feat|fix)\b/.test(title) && !/^\w+\((audio|net|ci|deps|vercel|plan|test|tests)\)/.test(title))

const api = (path: string, ...more: string[]) =>
  execFileSync("gh", ["api", `repos/craigoley/${path}`, ...more], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })

function fetchPlay({ title, repo, moments }: GameSource, card: string): GamePlay {
  const runs = JSON.parse(api(`${repo}/actions/workflows/play.yml/runs?branch=main&status=success&per_page=10`)) as {
    workflow_runs: { id: number; event: string }[]
  }
  // A fork can name its branch main too, but its runs are always of a pull request
  const run = runs.workflow_runs.find(({ event }) => event !== "pull_request")
  if (run === undefined) throw new Error("no finished play of main")
  const folder = join(GAME_PLAYS_DIR, repo)
  execFileSync("gh", ["run", "download", String(run.id), "--repo", `craigoley/${repo}`, "--name", "play-report", "--dir", folder])
  const report = JSON.parse(readFileSync(join(folder, "report.json"), "utf8")) as PlayReport
  const pictures = report.sessions
    .filter(({ name }) => name.startsWith("computer"))
    .flatMap(({ screenshots }) => screenshots)
    .filter(({ caption, file }) => moments.test(caption) && /^[\w-]+\.jpg$/.test(file))
    .map(({ file }) => join(folder, file))
  const cardCommit = commitIn(card)
  if (!/^[0-9a-f]{40}$/.test(report.commit)) throw new Error("the report names no commit")
  if (cardCommit === "") return { title, commit: report.commit, cardCommit, changes: [], pictures }
  const { commits } = JSON.parse(api(`${repo}/compare/${cardCommit}...${report.commit}`)) as { commits: { commit: { message: string } }[] }
  return { title, commit: report.commit, cardCommit, changes: changesToSee(commits.map(({ commit }) => commit.message)).reverse(), pictures }
}

// The games that have no repository on GitHub, so no play of their own. Their published page is the only thing to compare
// a card with. Its code names tell whether the game changed. Only then does a browser open the game, once, go past
// its start screen and take one picture. It never plays on: the live games are for people.

export interface PageGame {
  title: string
  /** Where its card leads. */
  url: string
  /** Goes past the start screen, so that the picture shows the game and no menu. */
  start?: (page: Page) => Promise<void>
  crop: Crop
}

const whole = { left: 0, top: 0, width: 1, height: 1 }
const press = (name: RegExp) => (page: Page) => page.getByRole("button", { name }).first().click()

export const PAGE_GAMES: PageGame[] = [
  { title: "Emoji Grid", url: "https://emojigrid.vercel.app", start: press(/^start game/i), crop: { left: 0.07, top: 0.325, width: 0.42, height: 0.42 } },
  { title: "CatMazes", url: "https://catmazes.vercel.app", crop: { left: 0.3, top: 0.34, width: 0.4, height: 0.4 } },
  {
    title: "Break the Ice",
    url: "https://icegame.vercel.app",
    start: async (page) => {
      await page.getByText(/^welcome to/i).locator("xpath=..").getByRole("button").first().click()
      await press(/^start game/i)(page)
    },
    crop: { left: 0.24, top: 0.24, width: 0.52, height: 0.52 },
  },
  { title: "Gardening Tycoon", url: "https://gardeningtycoon.vercel.app", start: press(/^start playing/i), crop: whole },
  { title: "Art Studio", url: "https://v0-drawing-game-with-wallet.vercel.app", crop: whole },
  { title: "Bedroom Designer", url: "https://bedroomdesigner.vercel.app", crop: whole },
  {
    title: "Lemonade Stand",
    url: "https://v0-gabby-lemonade-stand.vercel.app",
    start: async (page) => {
      await page.getByRole("textbox").fill("Gabby")
      await press(/^start your business/i)(page)
    },
    crop: whole,
  },
  { title: "Scoop Shop", url: "https://v0-ice-cream-shop-simulator.vercel.app", start: press(/^start your shop/i), crop: whole },
]

/** Seven digits that change when the page's scripts or styles do: a build names each of those files after its content. */
export function versionOf(html: string): string {
  const files = new Set([...html.matchAll(/\/_next\/static\/[\w./~%()[\]-]+?\.(?:js|css)/g)].map(([file]) => file))
  if (files.size === 0) throw new Error("the page names no script or style, so its version is unknown")
  return createHash("sha256").update([...files].sort().join("\n")).digest("hex").slice(0, 7)
}

async function lookAtPage({ title, url, start }: PageGame, card: string): Promise<GamePlay> {
  const response = await fetch(url, { signal: AbortSignal.timeout(20_000) })
  if (!response.ok) throw new Error(`the page answered HTTP ${response.status}`)
  const commit = versionOf(await response.text())
  const cardCommit = commitIn(card)
  if (commit === cardCommit) return { title, commit, cardCommit, changes: [], pictures: [] }

  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    page.setDefaultTimeout(15_000)
    // Reads the game's own files, and art or fonts from elsewhere. Nothing is sent: no score, no player, no visitor to count
    await page.route("**/*", (route) => {
      const request = route.request()
      const own = new URL(request.url()).origin === new URL(url).origin
      const reads = request.method() === "GET" && (own || ["image", "font", "stylesheet"].includes(request.resourceType()))
      return reads && !request.url().includes("/_vercel/") ? route.continue() : route.abort()
    })
    await page.routeWebSocket(/./, (socket) => socket.close())
    await page.goto(url, { waitUntil: "networkidle", timeout: 30_000 })
    await start?.(page)
    await page.waitForTimeout(3_000) // The screens fade in
    const folder = join(GAME_PLAYS_DIR, title.toLowerCase().replaceAll(" ", "-"))
    mkdirSync(folder, { recursive: true })
    const picture = join(folder, "page.jpg")
    await page.screenshot({ path: picture, type: "jpeg", quality: 90 })
    return { title, commit, cardCommit, changes: ["its published code. It has no repository here, so only the pictures show what"], pictures: [picture] }
  } finally {
    await browser.close()
  }
}

async function main() {
  rmSync(GAME_PLAYS_DIR, { recursive: true, force: true })
  mkdirSync(GAME_PLAYS_DIR)
  const cards = cardPictures(readFileSync("app/page.tsx", "utf8"))
  const found: GamePlays = { plays: [], unread: [] }
  const compare = async (title: string, look: (card: string) => GamePlay | Promise<GamePlay>) => {
    const card = cards.get(title)
    if (card === undefined) return // No longer on the page
    try {
      found.plays.push(await look(card))
    } catch (error) {
      found.unread.push(`${title} (${(error as Error).message.split("\n")[0].slice(0, 120)})`)
      console.log(`::warning title=A game was not compared with its card::${title}: ${(error as Error).message}`)
    }
  }
  for (const source of SOURCES) await compare(source.title, (card) => fetchPlay(source, card))
  await Promise.all(PAGE_GAMES.map((game) => compare(game.title, (card) => lookAtPage(game, card))))
  writeFileSync(join(GAME_PLAYS_DIR, "plays.json"), JSON.stringify(found, null, 2))
  for (const { title, commit, changes, pictures } of found.plays) console.log(`${title}: played at ${commit.slice(0, 7)}, ${changes.length} changes since the card's picture, ${pictures.length} pictures`)
}

if (import.meta.main) void main()
