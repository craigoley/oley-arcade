import type { Game } from "@/components/game-card"
import { GamePicker } from "@/components/game-picker"
import { HeroSection } from "@/components/hero-section"
import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"

export default function HomePage() {
  const games = [
    {
      id: "roguedescent",
      title: "Rogue Descent",
      shortDescription: "Fight down through a new dungeon every run, with a boss on each floor.",
      phoneFit: "Touch controls",
      kind: "action",
      url: "https://rogue-descent.vercel.app/",
      screenshotUrl: "/screenshots/rogue-descent-699ae12.jpg",
    },
    {
      id: "neondrift",
      title: "Neon Drift",
      shortDescription: "Race through a synthwave dreamscape at high speed.",
      phoneFit: "Touch controls",
      kind: "action",
      url: "https://neondrift-game.vercel.app/",
      screenshotUrl: "/screenshots/neon-drift-3758370.jpg",
    },
    {
      id: "wordisles",
      title: "Word Isles",
      shortDescription: "Spell words by hopping from island to island.",
      roundLength: "2 min a round",
      phoneFit: "Touch controls",
      badge: "New puzzle every hour",
      kind: "puzzle",
      url: "https://wordisles.com",
      screenshotUrl: "/screenshots/word-isles-1e40fca.jpg",
    },
    {
      id: "wildtrails",
      title: "Wild Trails",
      shortDescription: "Track and catch elusive creatures across wild biomes.",
      phoneFit: "Touch controls",
      kind: "action",
      url: "https://wild-trails-game.vercel.app/",
      screenshotUrl: "/screenshots/wild-trails-aa5ac6b.jpg",
    },
    {
      id: "wreckterra",
      title: "Wreckterra",
      shortDescription: "Fight armed cars on the real streets of any place you pick.",
      roundLength: "Up to 5 min a round",
      phoneFit: "Touch controls",
      kind: "action",
      url: "https://wreckterra.vercel.app",
      screenshotUrl: "/screenshots/wreckterra-b0e4989.jpg",
    },
    {
      id: "emojigrid",
      title: "Emoji Grid",
      shortDescription: "Match patterns and outsmart the colorful grid.",
      roundLength: "2 min a round",
      kind: "puzzle",
      url: "https://emojigrid.vercel.app",
      screenshotUrl: "/screenshots/emoji-grid-d653e54.jpg",
    },
    {
      id: "catmazes",
      title: "CatMazes",
      shortDescription: "Guide curious cats through tricky mazes.",
      kind: "puzzle",
      url: "https://catmazes.vercel.app",
      screenshotUrl: "/screenshots/catmazes-7f123ad.jpg",
    },
    {
      id: "breaktheice",
      title: "Break the Ice",
      shortDescription: "Melt your way to mastery in this cool logic game.",
      roundLength: "Under 4 min a round",
      kind: "puzzle",
      url: "https://icegame.vercel.app",
      screenshotUrl: "/screenshots/break-the-ice-500f729.jpg",
    },
    {
      id: "gardeningtycoon",
      title: "Gardening Tycoon",
      shortDescription: "Build your garden empire from seed to success.",
      kind: "create",
      url: "https://gardeningtycoon.vercel.app",
      screenshotUrl: "/screenshots/gardening-tycoon-019291d.jpg",
    },
    {
      id: "artstudio",
      title: "Art Studio",
      shortDescription: "Draw a picture and earn rewards for it.",
      kind: "create",
      url: "https://v0-drawing-game-with-wallet.vercel.app",
      screenshotUrl: "/screenshots/art-studio-7f9af98.jpg",
    },
    {
      id: "bedroomdesigner",
      title: "Bedroom Designer",
      shortDescription: "Design your dream bedroom with style.",
      kind: "create",
      url: "https://bedroomdesigner.vercel.app",
      screenshotUrl: "/screenshots/bedroom-designer-f0d0a96.jpg",
    },
    {
      id: "lemonadestand",
      title: "Lemonade Stand",
      shortDescription: "Run your own lemonade business empire.",
      kind: "create",
      url: "https://v0-gabby-lemonade-stand.vercel.app",
      screenshotUrl: "/screenshots/lemonade-stand-d09dbd1.jpg",
    },
    {
      id: "scoopshop",
      title: "Scoop Shop",
      shortDescription: "Serve perfect ice cream orders to happy customers.",
      kind: "create",
      url: "https://v0-ice-cream-shop-simulator.vercel.app",
      screenshotUrl: "/screenshots/scoop-shop-10adb43.jpg",
    },
  ] satisfies Game[]

  return (
    <div className="min-h-screen bg-background text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-white focus:ring-2 focus:ring-pink-500"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="pt-16">
        <HeroSection />
        <section id="games" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <h2 className="sr-only">Our Games</h2>
          <GamePicker games={games} />
        </section>
      </main>
      <Footer />
    </div>
  )
}
