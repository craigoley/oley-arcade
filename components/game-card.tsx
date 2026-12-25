import Image from "next/image"
import { ExternalLink, Gamepad, Smartphone, Timer } from "lucide-react"

export interface Game {
  id: string
  title: string
  shortDescription: string
  url: string
  /** Which filter shows it. A game without one shows under "All" only. */
  kind?: "action" | "puzzle" | "create"
  badge?: string
  /** How long one round takes, in a few words, as the game itself states it. Leave it out when nobody has checked. */
  roundLength?: string
  /** Whether the game plays on a phone, in a few words, as the game itself states it. Leave it out when nobody has checked. */
  phoneFit?: string
  /** A picture of 640 by 400 pixels in public/. */
  screenshotUrl?: string
}

export function GameCard({ game, isNearTop }: { game: Game; isNearTop: boolean }) {
  return (
    <a
      href={game.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col overflow-hidden rounded-xl bg-gray-800/80 shadow-lg ring-1 ring-white/10 transition duration-200 hover:ring-2 hover:ring-pink-500 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-pink-500 motion-safe:hover:-translate-y-1 motion-safe:active:translate-y-0"
    >
      <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-gradient-to-br from-purple-600 to-pink-600">
        {/* Shows while the picture loads, and when there is none */}
        <Gamepad aria-hidden="true" className="size-12 text-white/30" />
        {game.screenshotUrl && (
          <Image
            src={game.screenshotUrl}
            alt=""
            width={640}
            height={400}
            loading={isNearTop ? "eager" : "lazy"}
            className="absolute inset-0 size-full object-cover card-peek transition-transform duration-300 motion-safe:group-hover:scale-105"
          />
        )}
        {game.badge && (
          <span className="absolute left-2 top-2 rounded-full bg-gray-950/85 px-2 py-0.5 text-xs font-semibold text-amber-300">
            {game.badge}
          </span>
        )}
        {/* Sits on the picture, so a card with chips is no taller than one without; the row wraps so two chips never overlap */}
        {(game.roundLength || game.phoneFit) && (
          <div className="absolute inset-x-2 bottom-2 flex flex-wrap gap-1">
            {game.roundLength && (
              <p className="flex items-center gap-1 rounded-full bg-gray-950/85 px-2 py-0.5 text-xs font-semibold text-amber-300">
                <Timer aria-hidden="true" className="size-3.5 shrink-0" />
                {game.roundLength}
              </p>
            )}
            {game.phoneFit && (
              <p className="flex items-center gap-1 rounded-full bg-gray-950/85 px-2 py-0.5 text-xs font-semibold text-amber-300">
                <Smartphone aria-hidden="true" className="size-3.5 shrink-0" />
                {game.phoneFit}
              </p>
            )}
          </div>
        )}
      </div>
      <div className="flex grow flex-col p-3 sm:p-4">
        <h3 className="flex items-start justify-between gap-2 font-display text-sm font-bold text-white sm:text-lg">
          {game.title}
          <ExternalLink aria-hidden="true" className="mt-1 hidden size-4 shrink-0 text-gray-400 group-hover:text-pink-400 sm:block" />
        </h3>
        <p className="mt-1 text-xs text-gray-300 sm:text-sm">{game.shortDescription}</p>
        <span className="sr-only">(opens new tab)</span>
      </div>
    </a>
  )
}
