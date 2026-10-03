"use client"

import React from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, Compass, Sparkles, Shield, Zap, Check } from "lucide-react"
import { Button } from "@/components/ui/button"

const PARTICLES = [
  { top: "15%", left: "10%", size: "4px", delay: "0s", duration: "4s" },
  { top: "25%", left: "85%", size: "6px", delay: "1s", duration: "5s" },
  { top: "70%", left: "15%", size: "5px", delay: "2s", duration: "4.5s" },
  { top: "60%", left: "80%", size: "3px", delay: "0.5s", duration: "3.5s" },
  { top: "40%", left: "5%", size: "4px", delay: "1.5s", duration: "6s" },
  { top: "80%", left: "90%", size: "5px", delay: "2.5s", duration: "4s" },
  { top: "10%", left: "70%", size: "3px", delay: "3s", duration: "5s" },
  { top: "85%", left: "40%", size: "4px", delay: "1.2s", duration: "4.2s" },
]

export function CTASection() {
  return (
    <section className="relative w-full overflow-hidden py-28 sm:py-36">
      
      {/* Animated Gradient Background with hue-rotate animation */}
      <div 
        className="animate-gradient-shift absolute inset-0 -z-10"
        style={{
          background: "linear-gradient(135deg, #833AB4 0%, #DC2743 45%, #F09433 100%)",
        }}
      />

      {/* Floating Particles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {PARTICLES.map((p, idx) => (
          <div
            key={idx}
            className="absolute rounded-full bg-white/40 animate-pulse"
            style={{
              top: p.top,
              left: p.left,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}
      </div>

      {/* Ambient Inner Shadow / Vignette */}
      <div className="pointer-events-none absolute inset-0 bg-radial-gradient from-transparent via-black/10 to-black/40" />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center text-white">
        
        {/* Pill Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/20 px-4 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur-md"
        >
          <Sparkles className="h-3.5 w-3.5 text-white" />
          <span>JOIN THE NEXT GENERATION</span>
        </motion.div>

        {/* Large Headline: white, bold */}
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mt-6 font-sans text-4xl font-black tracking-[-0.03em] sm:text-6xl lg:text-7xl leading-[1.05]"
        >
          Ready to share <br className="hidden sm:inline" />
          your creative world?
        </motion.h2>

        {/* Subtext */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-lg sm:text-xl text-white/90 max-w-xl mx-auto leading-relaxed"
        >
          Sign up today and experience Instagram 2.0 with over 50,000 top creators, photographers, and visual artists.
        </motion.p>

        {/* Two Buttons: white (primary) + outline white */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link href="/register" className="w-full sm:w-auto">
            <Button
              size="lg"
              className="h-14 w-full rounded-2xl bg-white text-black font-extrabold text-base shadow-[0_20px_50px_rgba(0,0,0,0.4)] transition-all duration-300 hover:bg-white/95 hover:scale-105 active:scale-95 sm:w-auto px-9"
            >
              <span>Create Free Account</span>
              <ArrowRight className="h-4 w-4 ml-1.5 text-pink-600" />
            </Button>
          </Link>

          <a href="#explore" className="w-full sm:w-auto">
            <Button
              variant="outline"
              size="lg"
              className="h-14 w-full rounded-2xl border-white/50 bg-white/10 text-white font-bold text-base backdrop-blur-xl transition-all duration-300 hover:bg-white/20 hover:border-white hover:scale-105 active:scale-95 sm:w-auto px-8"
            >
              <Compass className="h-4 w-4 mr-1.5" />
              <span>Explore Platform</span>
            </Button>
          </a>
        </motion.div>

        {/* Trust Badges Below: "🔒 No spam" | "✓ Free forever" | "⚡ Setup in 2 min" */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-14 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-sm font-semibold text-white/90"
        >
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-white" />
            <span>No spam</span>
          </div>

          <div className="hidden sm:inline text-white/40">•</div>

          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-white" />
            <span>Free forever</span>
          </div>

          <div className="hidden sm:inline text-white/40">•</div>

          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-white" />
            <span>Setup in 2 min</span>
          </div>
        </motion.div>

      </div>
    </section>
  )
}
