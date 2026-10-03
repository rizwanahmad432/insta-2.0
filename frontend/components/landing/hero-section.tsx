"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { ArrowRight, Compass, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { HeroVisual } from "./hero-visual"

function AnimatedCounter({ end = 50000 }: { end?: number }) {
  const [count, setCount] = useState(48200)

  useEffect(() => {
    let start = 48200
    const duration = 1800
    const stepTime = 20
    const steps = duration / stepTime
    const increment = (end - start) / steps

    const timer = setInterval(() => {
      start += increment
      if (start >= end) {
        setCount(end)
        clearInterval(timer)
      } else {
        setCount(Math.floor(start))
      }
    }, stepTime)

    return () => clearInterval(timer)
  }, [end])

  return <span>{count.toLocaleString()}+</span>
}

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-32 pb-24 sm:pt-40 sm:pb-32 bg-black">
      
      {/* Background Subtle Grid Pattern */}
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-60" />

      {/* Radial Gradient Glow Behind Hero */}
      <div 
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 -z-10 h-[650px] w-full max-w-7xl"
        style={{
          background: "radial-gradient(ellipse at 50% 0%, rgba(225,48,108,0.2) 0%, rgba(131,58,180,0.12) 35%, transparent 70%)"
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          
          {/* Left Column: Eyebrow, Headline, Copy, CTAs, Social Proof */}
          <div className="text-center lg:col-span-7 lg:text-left">
            
            {/* Eyebrow tag: "✦ Now in Beta" with pulse dot */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md shadow-inner"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-pink-500" />
              </span>
              <span>✦ Now in Beta</span>
            </motion.div>

            {/* Headline: MASSIVE typography clamp(3rem, 8vw, 7rem), font-weight: 900, letter-spacing: -0.04em */}
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mt-6 font-sans font-black tracking-[-0.04em] text-white leading-[0.98]"
              style={{ fontSize: "clamp(3rem, 7.5vw, 6.5rem)" }}
            >
              Share what <br />
              <span className="bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent">
                inspires you.
              </span>
            </motion.h1>

            {/* Subtext: larger, max-width 480px, line-height 1.7 */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-6 text-lg sm:text-xl text-gray-300 mx-auto lg:mx-0 max-w-[480px]"
              style={{ lineHeight: 1.7 }}
            >
              Connect with people, discover new perspectives, and express yourself on the next-generation visual stage.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start"
            >
              <Link href="/register" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  style={{ boxShadow: "0 0 25px rgba(225,48,108,0.5)" }}
                  className="h-14 w-full gap-2.5 rounded-2xl bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] px-8 text-base font-bold text-white transition-all duration-300 hover:scale-105 hover:brightness-110 active:scale-95 sm:w-auto"
                >
                  <span>Start Creating Free</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>

              <a href="#explore" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  className="h-14 w-full gap-2.5 rounded-2xl border-white/15 bg-white/5 px-7 text-base font-semibold text-white backdrop-blur-xl transition-all duration-300 hover:bg-white/10 hover:border-white/30 sm:w-auto"
                >
                  <Compass className="h-4 w-4 text-pink-400" />
                  <span>Explore Network</span>
                </Button>
              </a>
            </motion.div>

            {/* Social Proof Row */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-12 flex flex-wrap items-center justify-center gap-5 pt-8 border-t border-white/10 lg:justify-start"
            >
              {/* 5 Avatar Stack */}
              <div className="flex -space-x-3">
                {[
                  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
                  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
                  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80",
                  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80",
                  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80",
                ].map((avatar, idx) => (
                  <div
                    key={idx}
                    className="relative h-10 w-10 rounded-full border-2 border-black overflow-hidden shadow-md"
                  >
                    <Image
                      src={avatar}
                      alt="Creator avatar"
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>

              {/* Creator count & star rating */}
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400" />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-white">4.9 / 5</span>
                </div>
                <p className="mt-0.5 text-xs text-gray-400 font-medium">
                  Join <span className="font-bold text-white"><AnimatedCounter end={50000} /></span> creators worldwide
                </p>
              </div>

            </motion.div>

          </div>

          {/* Right Column: Floating Phone Mockup */}
          <div className="lg:col-span-5 w-full">
            <HeroVisual />
          </div>

        </div>
      </div>
    </section>
  )
}
