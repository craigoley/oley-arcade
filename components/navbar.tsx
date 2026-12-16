"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Menu, X, Gamepad2 } from "lucide-react"

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-background/90 backdrop-blur-md shadow-md" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center">
              <Gamepad2 className="h-6 w-6 mr-2 text-pink-500" />
              <span className="text-2xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
                OleyArcade
              </span>
            </Link>
          </div>
          <div className="hidden md:flex items-center space-x-8">
            <Link href="#games" className="text-gray-300 hover:text-white transition-colors font-medium">
              Games
            </Link>
            <Link href="#about" className="text-gray-300 hover:text-white transition-colors font-medium">
              About
            </Link>
          </div>
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              className="text-gray-400 hover:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pink-500"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        hidden={!isMenuOpen}
        className="md:hidden bg-background/95 backdrop-blur-md border-b border-gray-800"
      >
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
          <Link
            href="#games"
            className="block px-3 py-2 text-gray-300 hover:text-white font-medium"
            onClick={() => setIsMenuOpen(false)}
          >
            Games
          </Link>
          <Link
            href="#about"
            className="block px-3 py-2 text-gray-300 hover:text-white font-medium"
            onClick={() => setIsMenuOpen(false)}
          >
            About
          </Link>
        </div>
      </div>
    </nav>
  )
}
