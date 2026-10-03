"use client"

import React from "react"
import { motion } from "framer-motion"
import { Heart, Users, MessageCircle, Send, Bookmark, MoreHorizontal, Sparkles } from "lucide-react"
import Image from "next/image"

export function HeroVisual() {
  return (
    <div className="relative mx-auto flex w-full max-w-[480px] lg:max-w-[540px] items-center justify-center pt-8 pb-4">
      
      {/* Abstract Gradient Blob behind phone */}
      <div 
        className="pointer-events-none absolute -inset-6 -z-10 rounded-full opacity-60 blur-[100px]"
        style={{
          background: "radial-gradient(circle, rgba(225,48,108,0.4) 0%, rgba(131,58,180,0.3) 40%, rgba(247,119,55,0.2) 70%, transparent 80%)"
        }}
      />

      {/* Floating Notification Popup 1 (Top Left): alex liked your post */}
      <motion.div
        initial={{ opacity: 0, x: -30, y: -20 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6, ease: "easeOut" }}
        className="absolute -top-4 -left-3 sm:-left-8 z-30 flex items-center gap-3 rounded-2xl border border-white/20 bg-black/70 px-4 py-3 shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-2xl"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-500/20 text-pink-500">
          <Heart className="h-5 w-5 fill-pink-500" />
        </div>
        <div>
          <p className="text-xs font-semibold text-white">
            <span className="font-bold text-pink-400">alex</span> liked your post
          </p>
          <p className="text-[10px] text-gray-400">Just now</p>
        </div>
      </motion.div>

      {/* Floating Notification Popup 2 (Bottom Right): +234 new followers */}
      <motion.div
        initial={{ opacity: 0, x: 30, y: 30 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 0.8, duration: 0.6, ease: "easeOut" }}
        className="absolute -bottom-6 -right-2 sm:-right-6 z-30 flex items-center gap-3 rounded-2xl border border-white/20 bg-black/70 px-4 py-3 shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-2xl"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/20 text-purple-400">
          <Users className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-bold text-white flex items-center gap-1">
            +234 new followers
            <Sparkles className="h-3 w-3 text-yellow-400 fill-yellow-400" />
          </p>
          <p className="text-[10px] text-gray-400">Trending in your network</p>
        </div>
      </motion.div>

      {/* Floating Phone Mockup Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full relative"
      >
        <div 
          className="relative mx-auto w-[310px] sm:w-[350px] overflow-hidden rounded-[48px] border-[8px] border-[#2A2A2A] bg-black animate-float-hero shadow-[0_50px_100px_rgba(0,0,0,0.9)] ring-1 ring-white/20"
        >
          {/* Dynamic Island / Notch */}
          <div className="relative z-30 flex justify-center pt-3 pb-2 bg-black">
            <div className="flex h-4 w-24 items-center justify-between rounded-full bg-[#1A1A1A] px-2.5">
              <div className="h-2.5 w-2.5 rounded-full bg-[#0D0D0D]" />
              <div className="h-2 w-2 rounded-full bg-[#0D0D0D]" />
            </div>
          </div>

          {/* Stories Bar */}
          <div className="flex items-center gap-3 px-4 py-2.5 border-b border-white/10 bg-black/40 overflow-x-hidden">
            {[
              { name: "Your story", img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80", me: true },
              { name: "sarah.k", img: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80" },
              { name: "lucas_v", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80" },
              { name: "elena_w", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80" },
            ].map((story, i) => (
              <div key={i} className="flex flex-col items-center gap-1 shrink-0">
                <div className={`p-[2px] rounded-full ${story.me ? 'bg-white/20' : 'bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888]'}`}>
                  <div className="relative h-11 w-11 rounded-full overflow-hidden border-2 border-black">
                    <Image
                      src={story.img}
                      alt={story.name}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </div>
                </div>
                <span className="text-[10px] text-gray-300 font-medium truncate max-w-[48px]">{story.name}</span>
              </div>
            ))}
          </div>

          {/* Post Header */}
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="relative h-9 w-9 rounded-full overflow-hidden border border-white/20">
                <Image
                  src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80"
                  alt="Alex Morgan"
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <p className="text-xs font-bold text-white">alex_morgan</p>
                  <span className="flex h-3 w-3 items-center justify-center rounded-full bg-blue-500 text-[8px] text-white">✓</span>
                </div>
                <p className="text-[10px] text-gray-400">Tokyo, Japan</p>
              </div>
            </div>
            <MoreHorizontal className="h-4 w-4 text-gray-400" />
          </div>

          {/* Post Main Visual */}
          <div className="relative aspect-square w-full bg-[#181818] overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&auto=format&fit=crop&q=80"
              alt="Tokyo Neon"
              fill
              sizes="350px"
              className="object-cover"
              priority
            />
            <div className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2 py-0.5 text-[10px] text-white/90 backdrop-blur-md">
              1/3
            </div>
          </div>

          {/* Post Actions */}
          <div className="px-4 pt-3 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-white">
                <Heart className="h-5 w-5 fill-pink-500 text-pink-500 transition-transform active:scale-125" />
                <MessageCircle className="h-5 w-5 text-gray-200" />
                <Send className="h-5 w-5 text-gray-200" />
              </div>
              <Bookmark className="h-5 w-5 text-gray-200" />
            </div>

            <p className="mt-2.5 text-xs font-bold text-white">4,819 likes</p>
            <p className="mt-1 text-xs text-gray-300 leading-snug">
              <span className="font-bold text-white mr-1.5">alex_morgan</span>
              Midnight rain reflections across Shibuya 🌃
            </p>
            <p className="mt-1 text-[10px] text-gray-500 uppercase tracking-wide">3 HOURS AGO</p>
          </div>

          {/* Home Indicator bar */}
          <div className="flex justify-center pb-2 bg-black">
            <div className="h-1 w-28 rounded-full bg-white/30" />
          </div>
        </div>
      </motion.div>

    </div>
  )
}
