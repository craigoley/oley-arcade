import { expect, test, type Page } from "@playwright/test"
import { PlayRecorder } from "./recorder"

// Walks through the front page the way a visitor does: down to the games, then through every page of them.
// It reads where each "Play Now" leads and never opens a game: their live sites are not for a machine to visit.

const cards = (page: Page) =>
  page.locator('[aria-roledescription="carousel"] a[href]').evaluateAll((links) =>
    links.map((link) => {
      const card = link.closest(".group")!
      const picture = card.querySelector("img")
      return {
        title: card.querySelector("h3")?.textContent ?? "no title",
        href: link.getAttribute("href")!,
        picture: picture !== null && picture.complete && picture.naturalWidth > 0,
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
      try {
        await page.goto("/")
        await page.waitForTimeout(1500)
        await recorder.shot("the front page")
        let widest = await overflow(page)

        if (visitor.press === tap) {
          await tap(page, "Open menu")
          await page.waitForTimeout(500)
          await recorder.shot("the menu")
          await page.locator("#mobile-menu").getByRole("link", { name: "Games" }).tap()
        } else {
          await tabTo(page, "Scroll to games")
        }
        await page.waitForTimeout(1200)
        outcome = "did not get to every game"

        const pages = await page.getByRole("button", { name: /^Go to page/ }).count()
        const games = new Map<string, string>()
        const noPicture: string[] = []
        for (let number = 1; number <= pages; number++) {
          await expect(page.getByText(`Page ${number} of ${pages}`)).toBeVisible()
          // A picture further down loads only when it is nearly in view
          for (const picture of await page.locator('[aria-roledescription="carousel"] img').all()) await picture.scrollIntoViewIfNeeded()
          await page.waitForTimeout(1500)
          for (const card of await cards(page)) {
            if (games.has(card.title)) recorder.saw(`${card.title} is on more than one page`)
            games.set(card.title, card.href)
            if (!card.picture) noPicture.push(card.title)
          }
          widest = Math.max(widest, await overflow(page))
          await page.locator("#games, [aria-roledescription=carousel]").first().scrollIntoViewIfNeeded()
          await recorder.shot(`games, page ${number}`)
          if (number < pages) await visitor.press(page, "Show next games")
          await page.waitForTimeout(800)
        }

        await page.locator("#about").scrollIntoViewIfNeeded()
        await page.waitForTimeout(500)
        await recorder.shot("the end of the page")
        const notSafe = [...games].filter(([, href]) => !href.startsWith("https://")).map(([title]) => title)
        facts["games found"] = games.size
        facts["pages of games"] = pages
        facts["games shown without a picture"] = noPicture.join(", ") || "none"
        facts["games without an https link"] = notSafe.join(", ") || "none"
        facts["pixels wider than the screen"] = widest
        outcome = `got to all ${games.size} games on ${pages} pages`
        finished = games.size > 0
      } catch (error) {
        recorder.saw(`stopped: ${String(error).split("\n")[0]}`)
        await recorder.shot("where it stopped").catch(() => {})
      } finally {
        const session = await recorder.finish({ outcome, finished, facts })
        // Everything else is written down for the fleet to judge. Only a page that can't be used fails.
        expect(session.crashes, "uncaught errors").toEqual([])
        expect(session.finished, session.outcome).toBe(true)
      }
    })
  })
}
