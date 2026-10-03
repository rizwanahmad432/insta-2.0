"use client"

import React, { useState } from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { Eye, Heart, Send, Sparkles, MoreHorizontal, Clock, ShieldCheck, MessageCircle } from "lucide-react"

interface StoryItem {
  id: number
  author: string
  handle: string
  avatar: string
  timeAgo: string
  image: string
  viewsCount: string
  caption: string
}

const MOCK_STORIES: StoryItem[] = [
  {
    id: 1,
    author: "Zoe Martinez",
    handle: "@zoe_designs",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    timeAgo: "2h ago",
    image: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=600&auto=format&fit=crop&q=80",
    viewsCount: "1,420",
    caption: "Morning studio coffee & typography sketches ☕",
  },
  {
    id: 2,
    author: "Liam O'Connor",
    handle: "@liam_cinema",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    timeAgo: "4h ago",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80",
    viewsCount: "3,890",
    caption: "Camping under the Alpine peaks ⛺",
  },
  {
    id: 3,
    author: "Maya Lin",
    handle: "@maya_arch",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    timeAgo: "6h ago",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop&q=80",
    viewsCount: "940",
    caption: "Concrete shadows in the brutalist pavilion 🏛️",
  },
  {
    id: 4,
    author: "Alex Morgan",
    handle: "@alex_morgan",
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    timeAgo: "7h ago",
    image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=600&auto=format&fit=crop&q=80",
    viewsCount: "5,120",
    caption: "Santorini sunsets never get old 🌅",
  },
  {
    id: 5,
    author: "Elena Rostova",
    handle: "@elena_v",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    timeAgo: "8h ago",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&auto=format&fit=crop&q=80",
    viewsCount: "2,760",
    caption: "Bamboo mist walk early morning 🎋",
  },
]

export function StoriesSection() {
  const [activeStory, setActiveStory] = useState<StoryItem>(MOCK_STORIES[0])
  const [liked, setLiked] = useState(false)

  return (
    <section id="stories" className="relative py-28 sm:py-36 bg-black border-t border-white/10">
      
      {/* Background Accent */}
      <div className="pointer-events-none absolute top-1/3 right-1/4 h-[400px] w-[400px] rounded-full bg-purple-600/10 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-pink-500/30 bg-pink-500/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-pink-400">
            <Clock className="h-3 w-3" />
            <span>Ephemeral Storytelling</span>
          </div>

          <h2 className="mt-4 font-sans text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">
            Stories that disappear. <br />
            <span className="bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent">
              Moments that don&apos;t.
            </span>
          </h2>

          <p className="mt-4 text-base text-gray-400 sm:text-lg max-w-xl mx-auto">
            Share everyday unfiltered snippets that vanish after 24 hours. Keep up with your favorite friends without cluttering your permanent portfolio.
          </p>
        </motion.div>

        {/* Horizontal Scroll of Story Previews / Avatars with Gradient Rings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-14 flex items-center justify-center gap-6 overflow-x-auto pb-4 no-scrollbar"
        >
          {MOCK_STORIES.map((story) => {
            const isSelected = activeStory.id === story.id
            return (
              <button
                key={story.id}
                onClick={() => {
                  setActiveStory(story)
                  setLiked(false)
                }}
                className="group flex flex-col items-center gap-2.5 focus:outline-none transition-transform hover:scale-105 active:scale-95"
              >
                {/* Circular Story Ring with Gradient Border */}
                <div
                  className={`rounded-full p-[3px] transition-all duration-300 ${
                    isSelected
                      ? "bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] shadow-[0_0_20px_rgba(225,48,108,0.5)] scale-110"
                      : "bg-gradient-to-tr from-white/20 to-white/10 group-hover:from-pink-500/50 group-hover:to-purple-500/50"
                  }`}
                >
                  <div className="relative h-16 w-16 sm:h-18 sm:w-18 rounded-full overflow-hidden border-2 border-black">
                    <Image
                      src={story.avatar}
                      alt={story.author}
                      fill
                      sizes="72px"
                      className="object-cover"
                    />
                  </div>
                </div>

                <span
                  className={`text-xs font-semibold transition-colors ${
                    isSelected ? "text-white" : "text-gray-400 group-hover:text-gray-200"
                  }`}
                >
                  {story.author.split(" ")[0]}
                </span>
              </button>
            )
          })}
        </motion.div>

        {/* Story Viewer Mockup */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-10 flex justify-center"
        >
          <div className="relative aspect-[9/16] w-full max-w-[340px] overflow-hidden rounded-[36px] border-[6px] border-white/15 bg-black shadow-[0_30px_70px_rgba(0,0,0,0.9)]">
            
            {/* Background Story Image */}
            <Image
              src={activeStory.image}
              alt="Story"
              fill
              sizes="340px"
              className="object-cover transition-opacity duration-500"
              priority
            />

            {/* Dark Gradients top and bottom */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/75 via-transparent to-black/85" />

            {/* Top Multi-Segment Progress Bars */}
            <div className="absolute top-3.5 inset-x-3.5 flex items-center gap-1.5 z-20">
              <div className="h-1 flex-1 rounded-full bg-white/90 overflow-hidden">
                <div className="h-full bg-white w-3/4 rounded-full" />
              </div>
              <div className="h-1 flex-1 rounded-full bg-white/30" />
              <div className="h-1 flex-1 rounded-full bg-white/30" />
            </div>

            {/* Story Header */}
            <div className="absolute top-7 inset-x-3.5 flex items-center justify-between text-white z-20">
              <div className="flex items-center gap-2.5">
                <div className="relative h-8 w-8 rounded-full overflow-hidden border border-white">
                  <Image
                    src={activeStory.avatar}
                    alt={activeStory.author}
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold leading-tight">{activeStory.handle}</p>
                  <p className="text-[10px] text-gray-300">{activeStory.timeAgo}</p>
                </div>
              </div>

              <button aria-label="Story options" className="text-white/80 hover:text-white p-1">
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </div>

            {/* Story Caption Overlay */}
            <div className="absolute bottom-20 inset-x-4 z-20">
              <p className="text-xs text-white/95 font-medium leading-snug drop-shadow-md bg-black/40 backdrop-blur-md px-3 py-2 rounded-xl border border-white/10">
                {activeStory.caption}
              </p>
            </div>

            {/* Viewer Count Badge */}
            <div className="absolute bottom-12 left-4 z-20 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md border border-white/15">
              <Eye className="h-3.5 w-3.5 text-pink-400" />
              <span>{activeStory.viewsCount} views</span>
            </div>

            {/* Bottom Input & Reactions Bar */}
            <div className="absolute bottom-3 inset-x-3 flex items-center gap-2 z-20">
              <div className="flex-1 rounded-full border border-white/20 bg-black/50 px-4 py-2 text-xs text-white/70 backdrop-blur-md">
                Reply to {activeStory.author.split(" ")[0]}...
              </div>

              <button
                onClick={() => setLiked(!liked)}
                aria-label="Like story"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md border border-white/15 transition-transform active:scale-75"
              >
                <Heart
                  className={`h-4 w-4 transition-colors ${
                    liked ? "fill-pink-500 text-pink-500" : "text-white"
                  }`}
                />
              </button>

              <button
                aria-label="Share story"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md border border-white/15"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>

          </div>
        </motion.div>

        {/* 3 Feature Pills Below */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-4"
        >
          <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-bold text-gray-200 backdrop-blur-md">
            <Clock className="h-4 w-4 text-pink-400" />
            <span>24-Hour Disappearing Stories</span>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-bold text-gray-200 backdrop-blur-md">
            <Eye className="h-4 w-4 text-purple-400" />
            <span>Real-Time View Tracking</span>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-bold text-gray-200 backdrop-blur-md">
            <MessageCircle className="h-4 w-4 text-orange-400" />
            <span>Direct DM Replies & Stickers</span>
          </div>
        </motion.div>

      </div>
    </section>
  )
}
