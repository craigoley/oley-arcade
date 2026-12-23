import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, expect, test } from "vitest"

import { GameCarousel } from "@/components/game-carousel"

const games = Array.from({ length: 6 }, (_, index) => ({
  id: `game-${index + 1}`,
  title: `Game ${index + 1}`,
  shortDescription: "Short text",
  description: "Longer text",
  url: "https://example.com/",
  // Empty, so the card shows its placeholder and loads nothing.
  screenshotUrl: "",
}))

const shownTitles = () => screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)

afterEach(cleanup)

test("GameCarousel renders at most four game cards per page", () => {
  render(<GameCarousel games={games} />)
  expect(shownTitles()).toEqual(["Game 1", "Game 2", "Game 3", "Game 4"])
})

test("GameCarousel next button wraps from the last page back to the first", () => {
  render(<GameCarousel games={games} />)
  const next = screen.getByRole("button", { name: "Next games" })
  fireEvent.click(next)
  expect(shownTitles()).toEqual(["Game 5", "Game 6"])
  fireEvent.click(next)
  expect(shownTitles()).toEqual(["Game 1", "Game 2", "Game 3", "Game 4"])
})
