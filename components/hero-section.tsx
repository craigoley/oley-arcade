export function HeroSection() {
  return (
    <div className="relative overflow-hidden">
      <div className="arcade-grid absolute inset-0 opacity-30"></div>
      <div className="pixel-bg absolute inset-0"></div>
      <div className="relative mx-auto max-w-7xl px-4 py-6 text-center sm:py-8">
        <h1 className="glow-text font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
          <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 bg-clip-text text-transparent">
            Welcome to OleyArcade
          </span>
        </h1>
        <p className="mt-3 text-balance font-medium text-gray-300 sm:text-lg">
          Family-built AI-powered games. Play. Learn. Laugh.
        </p>
      </div>
    </div>
  )
}
