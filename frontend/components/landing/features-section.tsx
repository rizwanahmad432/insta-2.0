"use client"

import React from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { Camera, Clock, Video, Compass, MessageSquare, BarChart3, Heart, MessageCircle, Send, Sparkles } from "lucide-react"

interface BentoCardProps {
  icon: React.ElementType
  title: string
  description: string
  gradientBorder: string
  iconGradient: string
  badge?: string
  className?: string
  children?: React.ReactNode
}

function BentoCard({
  icon: Icon,
  title,
  description,
  gradientBorder,
  iconGradient,
  badge,
  className = "",
  children,
}: BentoCardProps) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0 },
      }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.3 }}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur-md transition-all duration-300 hover:border-white/25 hover:shadow-[0_20px_40px_-15px_rgba(225,48,108,0.2)] ${className}`}
    >
      {/* 3px Gradient Top Border with animated shine */}
      <div
        className="absolute top-0 left-0 right-0 h-[3px] transition-opacity duration-300 opacity-80 group-hover:opacity-100 group-hover:h-[4px]"
        style={{ background: gradientBorder }}
      />

      {/* Top Section: Icon and Badge */}
      <div>
        <div className="flex items-center justify-between">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl p-2.5 text-white shadow-md transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110"
            style={{ background: iconGradient }}
          >
            <Icon className="h-6 w-6" />
          </div>

          {badge && (
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-0.5 text-[11px] font-bold text-gray-300 backdrop-blur-sm">
              {badge}
            </span>
          )}
        </div>

        {/* Title: bold, 1.2rem */}
        <h3 className="mt-5 text-[1.2rem] font-bold tracking-tight text-white group-hover:text-pink-400 transition-colors">
          {title}
        </h3>

        {/* Description: muted, 0.9rem */}
        <p className="mt-2 text-[0.9rem] leading-relaxed text-gray-400">
          {description}
        </p>
      </div>

      {/* Optional Inner Preview Child (e.g. for Posts card) */}
      {children && <div className="mt-6">{children}</div>}

      {/* Ambient background hover glow */}
      <div 
        className="pointer-events-none absolute -bottom-12 -right-12 h-40 w-40 rounded-full opacity-0 blur-3xl transition-opacity duration-300 group-hover:opacity-30"
        style={{ background: gradientBorder }}
      />
    </motion.div>
  )
}

export function FeaturesSection() {
  return (
    <section id="features" className="relative py-28 sm:py-36 bg-black border-t border-white/10">
      
      {/* Ambient Lighting */}
      <div className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 h-[500px] w-full max-w-5xl bg-gradient-to-b from-pink-500/10 via-purple-500/5 to-transparent blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          {/* Pill label: "PLATFORM OVERVIEW" */}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-pink-500/30 bg-pink-500/10 px-3.5 py-1 text-xs font-bold tracking-wider text-pink-400">
            <Sparkles className="h-3 w-3" />
            <span>PLATFORM OVERVIEW</span>
          </div>

          {/* Heading split into gradient + white */}
          <h2 className="mt-4 font-sans text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl leading-[1.1]">
            Everything you love,{" "}
            <span className="bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent">
              re-engineered.
            </span>
          </h2>

          {/* Subtext centered, max 600px */}
          <p className="mt-4 text-base text-gray-400 sm:text-lg max-w-[600px] mx-auto leading-relaxed">
            Crafted with uncompromising attention to visual rhythm, silky-smooth interactions, and creator-first architecture.
          </p>
        </motion.div>

        {/* Bento Grid Layout */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ staggerChildren: 0.1 }}
          className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          
          {/* Large Bento Card (col-span-2): Posts Feature with mini UI preview */}
          <BentoCard
            icon={Camera}
            title="High-Fidelity Posts & Visual Feed"
            description="Share high-resolution photography and multi-slide carousels with lossless color profiles, fluid lightbox zoom, and instant community feedback."
            gradientBorder="linear-gradient(90deg, #F09433, #DC2743, #BC1888)"
            iconGradient="linear-gradient(135deg, #F09433, #DC2743)"
            badge="Flagship Feed"
            className="md:col-span-2"
          >
            {/* Mini UI Preview inside the card */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/60 p-4 shadow-xl backdrop-blur-xl">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="relative h-8 w-8 rounded-full overflow-hidden border border-pink-500/50">
                    <Image
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                      alt="Creator"
                      fill
                      sizes="32px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white flex items-center gap-1">
                      maya_visuals
                      <span className="text-blue-400 text-[10px]">✓</span>
                    </p>
                    <p className="text-[10px] text-gray-400">Kyoto, Japan</p>
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-pink-400 bg-pink-500/10 px-2 py-0.5 rounded-full border border-pink-500/20">
                  Ultra HD
                </span>
              </div>

              {/* Preview Image Strip */}
              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden group/img">
                  <Image
                    src="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=500&auto=format&fit=crop&q=80"
                    alt="Bamboo Path"
                    fill
                    sizes="200px"
                    className="object-cover transition-transform duration-500 group-hover/img:scale-110"
                  />
                </div>
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden group/img">
                  <Image
                    src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=500&auto=format&fit=crop&q=80"
                    alt="Lake Mist"
                    fill
                    sizes="200px"
                    className="object-cover transition-transform duration-500 group-hover/img:scale-110"
                  />
                </div>
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden group/img">
                  <Image
                    src="https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=500&auto=format&fit=crop&q=80"
                    alt="Tokyo Lights"
                    fill
                    sizes="200px"
                    className="object-cover transition-transform duration-500 group-hover/img:scale-110"
                  />
                </div>
              </div>

              {/* Action Bar */}
              <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1 text-pink-400 font-semibold">
                    <Heart className="h-4 w-4 fill-pink-500" />
                    3.8K
                  </span>
                  <span className="flex items-center gap-1 text-gray-300">
                    <MessageCircle className="h-4 w-4" />
                    142
                  </span>
                  <span className="flex items-center gap-1 text-gray-300">
                    <Send className="h-4 w-4" />
                    89
                  </span>
                </div>
                <span className="text-[10px] text-gray-500">Live preview</span>
              </div>
            </div>
          </BentoCard>

          {/* Small Card 1: Stories */}
          <BentoCard
            icon={Clock}
            title="Ephemeral Stories"
            description="Share fleeting 24-hour highlights with interactive viewer tracking, sticker reactions, and animated gradient rings."
            gradientBorder="linear-gradient(90deg, #DC2743, #BC1888)"
            iconGradient="linear-gradient(135deg, #DC2743, #BC1888)"
            badge="24h Moments"
          />

          {/* Small Card 2: Reels */}
          <BentoCard
            icon={Video}
            title="60 FPS Immersive Reels"
            description="Edge-to-edge vertical video streaming with audio waveform visualization, instant scrubbing, and zero buffer lag."
            gradientBorder="linear-gradient(90deg, #833AB4, #E1306C)"
            iconGradient="linear-gradient(135deg, #833AB4, #E1306C)"
            badge="Ultra Smooth"
          />

          {/* Small Card 3: Explore */}
          <BentoCard
            icon={Compass}
            title="Intelligent Explore Grid"
            description="Personalized discovery algorithm tailored to your artistic taste, trending creators, and emerging global aesthetics."
            gradientBorder="linear-gradient(90deg, #3B82F6, #8B5CF6)"
            iconGradient="linear-gradient(135deg, #3B82F6, #8B5CF6)"
            badge="AI Curated"
          />

          {/* Small Card 4: Messages */}
          <BentoCard
            icon={MessageSquare}
            title="Real-Time Direct Chat"
            description="Instant private messaging with live typing indicators, read receipts, media sharing, and emoji heart reactions."
            gradientBorder="linear-gradient(90deg, #10B981, #06B6D4)"
            iconGradient="linear-gradient(135deg, #10B981, #06B6D4)"
            badge="Instant Sync"
          />

          {/* Small Card 5: Analytics */}
          <BentoCard
            icon={BarChart3}
            title="Deep Creator Analytics"
            description="Monitor follower growth, view velocities, reach breakdowns, and post performance metrics in real time."
            gradientBorder="linear-gradient(90deg, #F59E0B, #EF4444)"
            iconGradient="linear-gradient(135deg, #F59E0B, #EF4444)"
            badge="Pro Insights"
          />

        </motion.div>

      </div>
    </section>
  )
}
