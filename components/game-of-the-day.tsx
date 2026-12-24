"use client"

import { useSyncExternalStore } from "react"
import Image from "next/image"
import { Gamepad, Star } from "lucide-react"
import type { Game } from "./game-card"

/** The pick changes at 00:00 UTC, so every visitor sees the same game at the same moment. */
const readDay = () => Math.floor(Date.now() / 86_400_000)

const DAY_MS = 86_400_000

/**
 * Tells React when the UTC day may have changed: at the next 00:00 UTC, and whenever the tab becomes
 * visible again (timers are throttled or paused in background tabs and while a device sleeps).
 * React re-reads the snapshot each time and re-renders only if the day number differs.
 */
const subscribeToDayChange = (onChange: () => void) => {
  let timer: ReturnType<typeof setTimeout>
  const schedule = () => {
    // A little past midnight, so an early-firing timer still lands on the new day
    const untilMidnight = DAY_MS - (Date.now() % DAY_MS) + 50
    timer = setTimeout(() => {
      onChange()
      schedule()
    }, untilMidnight)
  }
  const onVisible = () => {
    if (document.visibilityState === "visible") {
      onChange()
      clearTimeout(timer)
      schedule()
    }
  }
  schedule()
  document.addEventListener("visibilitychange", onVisible)
  return () => {
    clearTimeout(timer)
    document.removeEventListener("visibilitychange", onVisible)
  }
}

/** Not known on the server, so the first paint matches the prerendered page. */
const readDayOnServer = () => null

/** One game for a day number: each playable game in turn, in list order. */
export function pickOfTheDay(games: Game[], day: number): Game | undefined {
  // The same pool Surprise me uses: Oley Collections has no kind and is not a game
  const playable = games.filter((game) => game.kind)
  return playable[day % playable.length]
}

/** The link's height. The empty box before the day is known has the same one, so nothing moves. */
const BOX_HEIGHT = "h-24 sm:h-28"

export function GameOfTheDay({ games }: { games: Game[] }) {
  const day = useSyncExternalStore(subscribeToDayChange,readDay, readDayOnServer)
  const game = day === null ? undefined : pickOfTheDay(games, day)

  return (
    <section aria-labelledby="game-of-the-day-heading" className="mb-6 sm:mb-8">
      <h3 id="game-of-the-day-heading" className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-300 sm:text-base">
        <Star aria-hidden="true" className="size-4 shrink-0" />
        Game of the day
      </h3>
      {game ? (
        <a
          href={game.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`group flex ${BOX_HEIGHT} items-center gap-3 overflow-hidden rounded-xl bg-gray-800/80 pr-3 shadow-lg ring-2 ring-amber-400 transition duration-200 hover:bg-gray-800 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-pink-500 sm:gap-4 sm:pr-4`}
        >
          <div className="relative flex h-full w-32 shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-purple-600 to-pink-600">
            <Gamepad aria-hidden="true" className="size-8 text-white/30" />
            {game.screenshotUrl && (
              <Image
                src={game.screenshotUrl}
                alt=""
                width={640}
                height={400}
                loading="eager"
                className="absolute inset-0 size-full object-cover"
              />
            )}
          </div>
          <div className="min-w-0 grow">
            <p className="font-display text-base font-bold text-white sm:text-xl">{game.title}</p>
            <p className="mt-0.5 line-clamp-2 text-xs text-gray-300 sm:text-sm">{game.shortDescription}</p>
            <p className="mt-1 text-xs font-semibold text-pink-300 sm:text-sm">Play now</p>
            <span className="sr-only">(opens new tab)</span>
          </div>
        </a>
      ) : (
        <div aria-hidden="true" className={BOX_HEIGHT} />
      )}
    </section>
  )
}
