"use client"

import React from "react"
import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { Play, Flame, Music, Heart, MessageCircle, Share2, Check, Sparkles, Volume2 } from "lucide-react"
import { Button } from "@/components/ui/button"

const REELS_FEATURES = [
  "Hardware-accelerated 60 FPS video decoding pipeline",
  "Spatial audio support with creator sound waveform tagging",
  "Haptic-style double-tap heart interactions & sound clips",
  "Seamless endless vertical scroll with zero buffering",
]

export function ReelsSection() {
  return (
    <section 
      id="reels" 
      className="relative w-full overflow-hidden py-28 sm:py-36"
      style={{
        background: "linear-gradient(180deg, #000000 0%, #1A071E 35%, #250720 50%, #130419 65%, #000000 100%)"
      }}
    >
      {/* Background Ambient Glow Orbs */}
      <div className="pointer-events-none absolute top-1/2 left-1/4 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-pink-600/15 blur-[140px]" />
      <div className="pointer-events-none absolute top-1/2 right-1/4 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-purple-600/15 blur-[140px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-12 lg:gap-8">
          
          {/* Left Column: Text content */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="text-center lg:col-span-6 lg:text-left"
          >
            {/* Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-pink-500/30 bg-pink-500/10 px-4 py-1.5 text-xs font-bold text-pink-400">
              <Flame className="h-3.5 w-3.5 text-pink-400" />
              <span>Next-Gen Video Experience</span>
            </div>

            {/* Headline */}
            <h2 className="mt-5 font-sans text-4xl font-black tracking-[-0.03em] text-white sm:text-6xl lg:text-7xl leading-[1.05]">
              Short videos. <br />
              <span className="bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent">
                Endless discovery.
              </span>
            </h2>

            <p className="mt-6 text-lg text-gray-300 leading-relaxed max-w-xl mx-auto lg:mx-0">
              Immerse yourself in full-bleed vertical storytelling. Tap into viral creator rhythms, original soundscapes, and lightning-fast exploration.
            </p>

            {/* Feature List with Animated Checkmarks & Stagger */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ staggerChildren: 0.1, delayChildren: 0.2 }}
              className="mt-8 space-y-3.5 text-left max-w-md mx-auto lg:mx-0"
            >
              {REELS_FEATURES.map((feature, i) => (
                <motion.div
                  key={i}
                  variants={{
                    hidden: { opacity: 0, x: -20 },
                    visible: { opacity: 1, x: 0 },
                  }}
                  className="flex items-center gap-3"
                >
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] text-white shadow-md shadow-pink-500/30">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </div>
                  <span className="text-sm font-medium text-gray-200">{feature}</span>
                </motion.div>
              ))}
            </motion.div>

            {/* CTA Button: Outline with gradient text */}
            <div className="mt-10 flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
              <Link href="/register" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  className="h-14 w-full rounded-2xl border-white/20 bg-white/5 px-8 font-bold backdrop-blur-xl transition-all duration-300 hover:border-pink-500/50 hover:bg-white/10 hover:scale-105 active:scale-95 sm:w-auto"
                >
                  <span className="bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent font-extrabold text-base">
                    Watch Trending Reels →
                  </span>
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Right Column: 3 Phone Mockups (Stacked / Fanned in 3D) */}
          <div className="relative flex items-center justify-center lg:col-span-6 min-h-[520px] sm:min-h-[580px]">
            
            {/* Left Phone: smaller, rotated -15deg, behind */}
            <motion.div
              initial={{ opacity: 0, x: -60, rotate: -15 }}
              whileInView={{ opacity: 0.8, x: -75, rotate: -15 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="absolute left-4 sm:left-12 z-10 w-[200px] sm:w-[230px] rounded-[36px] border-[6px] border-[#2A2A2A] bg-black overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.9)] animate-float"
              style={{ animationDuration: "5s" }}
            >
              <div className="relative aspect-[9/16] w-full">
                <Image
                  src="https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?w=500&auto=format&fit=crop&q=80"
                  alt="Reel preview left"
                  fill
                  sizes="230px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
                <div className="absolute bottom-4 left-3 right-3 text-white text-xs">
                  <p className="font-bold text-white">@astral_voyage</p>
                  <p className="text-[10px] text-gray-300 line-clamp-1">Aurora over the Arctic fjord</p>
                </div>
              </div>
            </motion.div>

            {/* Right Phone: smaller, rotated +15deg, behind */}
            <motion.div
              initial={{ opacity: 0, x: 60, rotate: 15 }}
              whileInView={{ opacity: 0.8, x: 75, rotate: 15 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="absolute right-4 sm:right-12 z-10 w-[200px] sm:w-[230px] rounded-[36px] border-[6px] border-[#2A2A2A] bg-black overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.9)] animate-float-reverse"
              style={{ animationDuration: "6s" }}
            >
              <div className="relative aspect-[9/16] w-full">
                <Image
                  src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=500&auto=format&fit=crop&q=80"
                  alt="Reel preview right"
                  fill
                  sizes="230px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
                <div className="absolute bottom-4 left-3 right-3 text-white text-xs">
                  <p className="font-bold text-white">@kai_travels</p>
                  <p className="text-[10px] text-gray-300 line-clamp-1">Sunrise peaks in the Dolomites</p>
                </div>
              </div>
            </motion.div>

            {/* Center Phone: large, front, active reel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="relative z-20 w-[240px] sm:w-[280px] rounded-[44px] border-[7px] border-[#333333] bg-black overflow-hidden shadow-[0_35px_80px_rgba(225,48,108,0.35)] animate-float"
              style={{ animationDuration: "4s" }}
            >
              {/* Dynamic Island */}
              <div className="absolute top-2.5 inset-x-0 z-30 flex justify-center">
                <div className="h-3.5 w-20 rounded-full bg-black/90 backdrop-blur-sm border border-white/10" />
              </div>

              {/* Video Backdrop */}
              <div className="relative aspect-[9/16] w-full overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=700&auto=format&fit=crop&q=80"
                  alt="Reel center preview"
                  fill
                  sizes="280px"
                  className="object-cover"
                  priority
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/40" />

                {/* Right Floating Actions (Likes, Comments, Share) */}
                <div className="absolute bottom-16 right-3 z-20 flex flex-col items-center gap-4 text-white">
                  <div className="flex flex-col items-center gap-1">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 backdrop-blur-md transition-transform hover:scale-110 active:scale-95">
                      <Heart className="h-5 w-5 fill-pink-500 text-pink-500" />
                    </div>
                    <span className="text-[11px] font-bold">142K</span>
                  </div>

                  <div className="flex flex-col items-center gap-1">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 backdrop-blur-md">
                      <MessageCircle className="h-5 w-5" />
                    </div>
                    <span className="text-[11px] font-bold">2.4K</span>
                  </div>

                  <div className="flex flex-col items-center gap-1">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 backdrop-blur-md">
                      <Share2 className="h-5 w-5" />
                    </div>
                    <span className="text-[11px] font-bold">Share</span>
                  </div>
                </div>

                {/* Bottom Overlay Info (Creator, Audio) */}
                <div className="absolute bottom-4 left-3 right-16 z-20 text-white">
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="relative h-7 w-7 rounded-full overflow-hidden border border-white">
                      <Image
                        src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&auto=format&fit=crop&q=80"
                        alt="Creator"
                        fill
                        sizes="28px"
                        className="object-cover"
                      />
                    </div>
                    <p className="text-xs font-bold">kaito_visuals</p>
                    <span className="rounded-full bg-pink-500 px-2 py-0.5 text-[9px] font-bold">Follow</span>
                  </div>

                  <p className="text-xs text-gray-200 line-clamp-2 leading-tight mb-2">
                    Midnight Shibuya neon flow 🌧️ Audio synced with the city beats.
                  </p>

                  <div className="flex items-center gap-1.5 text-[10px] text-gray-300">
                    <Music className="h-3 w-3 text-pink-400" />
                    <span className="truncate">Lofi Tokyo Nights (Slowed + Reverb)</span>
                  </div>
                </div>

              </div>
            </motion.div>

          </div>

        </div>
      </div>
    </section>
  )
}
