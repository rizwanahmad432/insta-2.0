"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { Menu, X, ArrowRight, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { name: "Features", href: "#features" },
  { name: "Reels", href: "#reels" },
  { name: "Stories", href: "#stories" },
  { name: "Explore", href: "#explore" },
  { name: "Community", href: "#community" },
]

export function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Lock body scroll when mobile menu is active
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "unset"
    }
    return () => {
      document.body.style.overflow = "unset"
    }
  }, [mobileOpen])

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300",
          scrolled
            ? "border-b border-white/15 bg-black/70 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.8)] backdrop-blur-2xl py-3"
            : "border-b border-white/10 bg-black/40 backdrop-blur-xl py-4"
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          
          {/* Logo with animated gradient text on hover */}
          <Link
            href="/"
            className="group flex items-center gap-3 select-none"
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] p-2 text-white shadow-md shadow-pink-500/30 transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_0_25px_rgba(225,48,108,0.6)]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-full w-full stroke-white transition-transform duration-300 group-hover:rotate-6"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" strokeWidth="2.5" />
              </svg>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight text-white transition-colors duration-300 group-hover:bg-gradient-to-r group-hover:from-[#F09433] group-hover:via-[#DC2743] group-hover:to-[#BC1888] group-hover:bg-clip-text group-hover:text-transparent">
                InstaClone
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-pink-500/30 bg-pink-500/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-pink-400">
                <Sparkles className="h-2.5 w-2.5" />
                2.0
              </span>
            </div>
          </Link>

          {/* Center: Desktop Navigation Links with sliding underline hover */}
          <nav className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link, idx) => (
              <a
                key={link.name}
                href={link.href}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="relative px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:text-white"
              >
                <span>{link.name}</span>
                {hoveredIndex === idx && (
                  <motion.div
                    layoutId="navbar-underline"
                    className="absolute bottom-0 left-2 right-2 h-[2px] rounded-full bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888]"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </a>
            ))}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-3 sm:flex">
              <Link href="/login">
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-xl px-4 font-semibold text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
                >
                  Log in
                </Button>
              </Link>

              <Link href="/register">
                <Button
                  size="sm"
                  style={{ boxShadow: "0 0 20px rgba(225,48,108,0.5)" }}
                  className="gap-2 rounded-xl bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] px-5 font-bold text-white transition-all duration-300 hover:scale-105 hover:brightness-110 active:scale-95"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            {/* Mobile Menu Trigger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/10 md:hidden focus:outline-none"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

        </div>
      </header>

      {/* Full-Screen Mobile Menu with Stagger Animation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-black/95 px-6 pt-24 pb-10 backdrop-blur-3xl md:hidden"
          >
            <div className="flex flex-col gap-6">
              <p className="text-xs font-bold uppercase tracking-widest text-pink-500">Navigation</p>
              <nav className="flex flex-col gap-4">
                {NAV_LINKS.map((link, idx) => (
                  <motion.a
                    key={link.name}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * idx, duration: 0.25 }}
                    className="text-2xl font-black text-white hover:text-pink-400 transition-colors"
                  >
                    {link.name}
                  </motion.a>
                ))}
              </nav>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.3 }}
              className="flex flex-col gap-3 pt-6 border-t border-white/15"
            >
              <Link href="/login" onClick={() => setMobileOpen(false)}>
                <Button
                  variant="outline"
                  className="w-full h-12 rounded-xl border-white/20 bg-white/5 text-white font-semibold hover:bg-white/10"
                >
                  Log in
                </Button>
              </Link>
              <Link href="/register" onClick={() => setMobileOpen(false)}>
                <Button
                  style={{ boxShadow: "0 0 25px rgba(225,48,108,0.5)" }}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] text-white font-bold"
                >
                  Create Account
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
