import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import type { Game } from "@/components/game-card"
import { GamePicker } from "@/components/game-picker"

const game = (id: string, kind?: Game["kind"]): Game => ({
  id,
  title: `Title ${id}`,
  shortDescription: "Short text",
  url: `https://example.com/${id}`,
  kind,
})
const games = [game("a1", "action"), game("p1", "puzzle"), game("a2", "action"), game("c1", "create"), game("none")]

const shownGames = () =>
  within(screen.getByRole("list")).getAllByRole("link").map((link) => link.getAttribute("href")?.split("/").pop())
const press = (name: RegExp | string) => fireEvent.click(screen.getByRole("button", { name }))

const openTab = vi.fn()

beforeEach(() => {
  vi.stubGlobal("open", openTab)
  // jsdom has no matchMedia. This visitor asked for reduced motion, so nothing is animated.
  vi.stubGlobal("matchMedia", () => ({ matches: false }))
})
afterEach(() => {
  cleanup()
  openTab.mockReset()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test("a kind button shows only that kind, and All brings every game back", () => {
  render(<GamePicker games={games} />)
  expect(shownGames()).toEqual(["a1", "p1", "a2", "c1", "none"])

  press("Action")
  expect(shownGames()).toEqual(["a1", "a2"])
  expect(screen.getByRole("button", { name: "Action" }).getAttribute("aria-pressed")).toBe("true")
  expect(screen.getByRole("status").textContent).toBe("2 games")

  press("All")
  expect(shownGames()).toEqual(["a1", "p1", "a2", "c1", "none"])
})

test("Surprise me opens a game of the chosen kind and never the same one twice in a row", () => {
  render(<GamePicker games={games} />)
  press("Action")
  // The lowest roll takes the first choice each time, so only the "not the last one" rule can change the game.
  vi.spyOn(Math, "random").mockReturnValue(0)
  press(/^Surprise me/)
  press(/^Surprise me/)
  press(/^Surprise me/)

  expect(openTab.mock.calls.map(([url]) => url)).toEqual([
    "https://example.com/a1",
    "https://example.com/a2",
    "https://example.com/a1",
  ])
  expect(openTab).toHaveBeenLastCalledWith("https://example.com/a1", "_blank", "noopener,noreferrer")
  expect(screen.getByText("Title a1", { selector: "strong" })).toBeTruthy()
})

test("Surprise me never opens a game without a kind", () => {
  render(<GamePicker games={games} />)
  // The highest roll takes the last choice. The last game in the list has no kind.
  vi.spyOn(Math, "random").mockReturnValue(0.999)
  press(/^Surprise me/)
  expect(openTab.mock.calls.map(([url]) => url)).toEqual(["https://example.com/c1"])
})
