import { expect, test, type Page } from "@playwright/test"
import { readFileSync } from "node:fs"
import { PlayRecorder } from "./recorder"

// Walks through the front page the way a visitor does: down the list of games, then through each kind of them.
// It reads where each card leads and never opens a game: their live sites are for people.
// cards.play.ts compares the picture on a card with its game.

/** How many games the front page is given, read from its source, so that a page that loses some can't pass. */
const listed = (/const games = \[([\s\S]*?)\n\s*\]/.exec(readFileSync("app/page.tsx", "utf8"))?.[1].match(/^\s*url:/gm) ?? []).length

/** The kind of each game in that source, by its title. */
const kindOf = new Map(
  [...readFileSync("app/page.tsx", "utf8").matchAll(/title: "([^"]+)",[^}]*?kind: "(\w+)"/g)].map(([, title, kind]) => [title, kind]),
)

const cards = (page: Page) =>
  page.locator("#games li").evaluateAll((items) =>
    items.map((item) => {
      const picture = item.querySelector("img")
      return {
        title: item.querySelector("h3")?.textContent ?? "a card without a name",
        href: item.querySelector("a")?.href ?? "",
        picture: picture !== null && picture.complete && picture.naturalWidth > 0,
        top: item.getBoundingClientRect().top,
      }
    }),
  )

/** How far the page is wider than the window, which makes a phone scroll sideways. */
const overflow = async (page: Page) => (await page.evaluate(() => document.documentElement.scrollWidth)) - page.viewportSize()!.width

type Press = (page: Page, name: string) => Promise<void>

const tap: Press = (page, name) => page.getByRole("button", { name, exact: true }).tap()

/** Reaches a control with Tab alone, as a visitor without a mouse does. */
const tabTo: Press = async (page, name) => {
  const wanted = page.getByRole("button", { name, exact: true })
  // Starts from the top of the page each time, because the list below the buttons is long
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  for (let presses = 0; presses < 40; presses++) {
    if (await wanted.evaluate((button) => button === document.activeElement)) return page.keyboard.press("Enter")
    await page.keyboard.press("Tab")
  }
  throw new Error(`Tab never reached "${name}"`)
}

for (const visitor of [
  { name: "phone, touch", device: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, press: tap },
  { name: "computer, keyboard", device: { viewport: { width: 1280, height: 800 } }, press: tabTo },
]) {
  test.describe(visitor.name, () => {
    test.use(visitor.device)

    test("gets to every game", async ({ page }) => {
      const recorder = await PlayRecorder.start(page, visitor.name)
      const facts: Record<string, string | number | boolean> = {}
      let outcome = "could not open the front page"
      let finished = false
      let stopped = ""
      try {
        await page.goto("/")
        await page.waitForTimeout(1500)
        await recorder.shot("the front page")
        let widest = await overflow(page)

        const onFirstScreen = (await cards(page)).filter(({ top }) => top < page.viewportSize()!.height).length
        if (visitor.press === tap) {
          await tap(page, "Open menu")
          await page.waitForTimeout(500)
          await recorder.shot("the menu")
          await page.locator("#mobile-menu").getByRole("link", { name: "Games" }).tap()
          await page.waitForTimeout(800)
        }
        outcome = "did not get to every game"

        // A picture further down loads only when it is nearly in view
        for (const card of await page.locator("#games li").all()) {
          await card.scrollIntoViewIfNeeded()
          await page.waitForTimeout(150)
        }
        await page.waitForTimeout(1000)
        await recorder.shot("the last games")
        const all = await cards(page)
        const titles = all.map(({ title }) => title)
        const repeated = titles.filter((title, index) => titles.indexOf(title) !== index)
        const named = (some: typeof all) => some.map(({ title }) => title).join(", ") || "none"

        const kinds = await page.getByRole("group", { name: "Show games by kind" }).getByRole("button").allTextContents()
        const ofKind: string[] = []
        const wrongKinds: string[] = []
        for (const kind of kinds.slice(1)) {
          await visitor.press(page, kind)
          await page.waitForTimeout(500)
          const shown = await cards(page)
          // One kind of game, and every game of that kind
          const kindShown = kindOf.get(shown[0]?.title)
          const expected = [...kindOf].filter(([, other]) => other === kindShown).map(([title]) => title)
          if (kindShown === undefined || shown.map(({ title }) => title).join() !== expected.join()) wrongKinds.push(kind)
          ofKind.push(`${kind}: ${shown.length}`)
          widest = Math.max(widest, await overflow(page))
          await recorder.shot(`only ${kind}`)
        }
        await visitor.press(page, kinds[0])
        await page.waitForTimeout(500)
        const backToAll = (await cards(page)).length === all.length

        await page.locator("#about").scrollIntoViewIfNeeded()
        await page.waitForTimeout(500)
        await recorder.shot("the end of the page")
        facts["games found"] = all.length
        facts["games on the first screen"] = onFirstScreen
        facts["games of each kind"] = ofKind.join(", ")
        facts["kinds that show the wrong games"] = wrongKinds.join(", ") || "none"
        facts["games shown more than once"] = repeated.join(", ") || "none"
        facts["games shown without a picture"] = named(all.filter(({ picture }) => !picture))
        facts["games without an https link"] = named(all.filter(({ href }) => !href.startsWith("https://")))
        facts["pixels wider than the screen"] = widest
        finished = listed > 0 && all.length === listed && repeated.length === 0 && ofKind.length > 0 && wrongKinds.length === 0 && backToAll
        outcome = finished
          ? `got to all ${all.length} games, and to each kind of them`
          : `found ${all.length} of ${listed} games, and of each kind ${ofKind.join(", ") || "none"}`
      } catch (error) {
        stopped = String(error)
        recorder.saw(`stopped: ${stopped.split("\n")[0]}`)
        await recorder.shot("where it stopped").catch(() => {})
      } finally {
        const session = await recorder.finish({ outcome, finished, facts })
        // Everything else is written down for the fleet to judge. Only a page that can't be used fails.
        expect(session.crashes, "uncaught errors").toEqual([])
        expect(session.finished, `${session.outcome}\n${stopped}`).toBe(true)
      }
    })
  })
}
