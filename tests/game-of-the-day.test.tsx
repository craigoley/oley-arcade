import { act, cleanup, render, screen } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"

import type { Game } from "@/components/game-card"
import { GameOfTheDay, pickOfTheDay } from "@/components/game-of-the-day"

const game = (id: string, kind?: Game["kind"]): Game => ({
  id,
  title: `Title ${id}`,
  shortDescription: "Short text",
  url: `https://example.com/${id}`,
  kind,
})
const games = [game("a", "action"), game("none"), game("b", "puzzle"), game("c", "create")]

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

test("the game of the day gives every playable game its turn, and a game without a kind none", () => {
  const picks = [20000, 20001, 20002, 20003].map((day) => pickOfTheDay(games, day)?.id)
  expect([...picks.slice(0, 3)].sort()).toEqual(["a", "b", "c"])
  expect(picks[3]).toBe(picks[0])
  expect(pickOfTheDay([game("none")], 20000)).toBeUndefined()
})

test("an open page shows the next game of the day after midnight UTC", () => {
  vi.useFakeTimers({ now: Date.parse("2026-12-26T23:59:00Z") })
  const today = Math.floor(Date.now() / 86_400_000)
  render(<GameOfTheDay games={games} />)
  const shown = () => screen.getByRole("link").getAttribute("href")
  expect(shown()).toBe(pickOfTheDay(games, today)?.url)

  act(() => void vi.advanceTimersByTime(2 * 60_000))
  expect(shown()).toBe(pickOfTheDay(games, today + 1)?.url)
})
