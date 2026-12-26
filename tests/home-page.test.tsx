import { existsSync } from "node:fs"
import { join } from "node:path"
import { cleanup, render, screen, within } from "@testing-library/react"
import { afterEach, expect, test } from "vitest"

import HomePage from "@/app/page"

afterEach(cleanup)

const cards = () => {
  render(<HomePage />)
  return within(screen.getByRole("main").querySelector("#games ul") as HTMLElement).getAllByRole("link")
}

test("every card on the front page shows a picture that is in public", () => {
  const missing: string[] = []
  const links = cards()
  expect(links.length).toBeGreaterThan(5)
  for (const link of links) {
    // next/image puts the picture's own path in the url parameter.
    const src = link.querySelector("img")?.getAttribute("src") ?? ""
    const picture = new URL(src || "/none", "https://oleyarcade.com").searchParams.get("url") ?? src
    if (!picture.startsWith("/") || !existsSync(join(process.cwd(), "public", picture))) {
      missing.push(`${link.getAttribute("href")}: ${picture || "no picture"}`)
    }
  }
  expect(missing).toEqual([])
})

test("every card on the front page opens a different https address in a new tab", () => {
  const links = cards()
  const addresses = links.map((link) => link.getAttribute("href") ?? "")
  expect(addresses.filter((address) => !address.startsWith("https://"))).toEqual([])
  expect(new Set(addresses).size).toBe(addresses.length)
  expect(links.filter((link) => link.getAttribute("target") !== "_blank")).toEqual([])
})
