"use client"

import { useRef, useState } from "react"
import { Shuffle } from "lucide-react"
import { GameCard, type Game } from "./game-card"
import { GameOfTheDay } from "./game-of-the-day"

const KINDS: { kind: Game["kind"]; label: string }[] = [
  { kind: undefined, label: "All" },
  { kind: "action", label: "Action" },
  { kind: "puzzle", label: "Puzzles" },
  { kind: "create", label: "Build & create" },
]

/** Pictures on the first screen load at once, the others when they come near. */
const GAMES_NEAR_TOP = 8

/** Plays a short movement, only for visitors who have not asked for reduced motion. Click handlers only. */
function playIfMotionAllowed(element: Element | null, keyframes: Keyframe[], duration: number) {
  if (!element || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return
  element.animate(keyframes, { duration, easing: "ease-out" })
}

export function GamePicker({ games }: { games: Game[] }) {
  const [shownKind, setShownKind] = useState<Game["kind"]>()
  const [picked, setPicked] = useState<Game>()
  const lastSurprise = useRef("")
  const grid = useRef<HTMLUListElement>(null)
  const shown = shownKind ? games.filter(({ kind }) => kind === shownKind) : games

  const openSurprise = (event: React.MouseEvent<HTMLButtonElement>) => {
    const choices = shown.filter(({ kind }) => kind)
    // Not the one that came up last time, unless there is no other
    const others = choices.filter(({ id }) => id !== lastSurprise.current)
    const pool = others.length > 0 ? others : choices
    const game = pool[Math.floor(Math.random() * pool.length)]
    if (!game) return
    lastSurprise.current = game.id
    // Open first, inside the press, so the browser allows the new tab
    window.open(game.url, "_blank", "noopener,noreferrer")
    setPicked(game)
    playIfMotionAllowed(
      event.currentTarget.querySelector("svg"),
      [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }],
      400,
    )
  }

  return (
    <>
      <GameOfTheDay games={games} />
      <div className="mb-5 flex flex-wrap items-center justify-center gap-2 sm:mb-6 sm:gap-3">
        <div role="group" aria-label="Show games by kind" className="flex max-w-full flex-wrap justify-center gap-1 rounded-3xl bg-gray-800/80 p-1">
          {KINDS.map(({ kind, label }) => (
            <button
              key={label}
              type="button"
              aria-pressed={kind === shownKind}
              onClick={(event) => {
                setShownKind(kind)
                playIfMotionAllowed(event.currentTarget, [{ transform: "scale(0.9)" }, { transform: "scale(1.08)" }, { transform: "none" }], 250)
                playIfMotionAllowed(grid.current, [{ opacity: 0.4, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], 300)
              }}
              className="min-h-10 whitespace-nowrap rounded-full px-3 text-sm font-semibold text-gray-300 transition-colors hover:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pink-500 aria-pressed:bg-white aria-pressed:text-gray-950 sm:px-5"
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={openSurprise}
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 px-5 text-sm font-semibold text-white shadow-lg transition hover:from-purple-700 hover:to-pink-700 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white motion-safe:active:scale-95"
        >
          <Shuffle aria-hidden="true" className="size-4" />
          Surprise me
          <span className="sr-only">(opens a game in a new tab)</span>
        </button>
      </div>
      <p aria-live="polite" className="-mt-3 mb-4 min-h-5 text-center text-sm text-amber-300 sm:-mt-4">
        {picked && (
          <>
            Surprise! Opened <strong>{picked.title}</strong>.
          </>
        )}
      </p>
      <p role="status" className="sr-only">
        {shown.length} games
      </p>
      <ul ref={grid} className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((game, index) => (
          <li key={game.id} className={game.id === picked?.id ? "rounded-xl ring-4 ring-amber-400" : undefined}>
            <GameCard game={game} isNearTop={index < GAMES_NEAR_TOP} />
          </li>
        ))}
      </ul>
    </>
  )
}
