"use client"

import React from "react"
import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { Heart, MessageCircle, Play, Compass, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ExploreMedia {
  id: number
  title: string
  author: string
  likes: string
  comments: string
  image: string
  isReel?: boolean
  spanClass: string
}

const EXPLORE_ITEMS: ExploreMedia[] = [
  {
    id: 1,
    title: "Alpine Lake Mist",
    author: "@kai_travels",
    likes: "24.8K",
    comments: "342",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80",
    spanClass: "col-span-1 row-span-2 sm:col-span-2 sm:row-span-2",
  },
  {
    id: 2,
    title: "Golden Hour Glow",
    author: "@maya_portrait",
    likes: "18.2K",
    comments: "194",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80",
    spanClass: "col-span-1 row-span-1",
  },
  {
    id: 3,
    title: "Cyber Neon Tokyo",
    author: "@neon_dreams",
    likes: "89.4K",
    comments: "1,120",
    image: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80",
    isReel: true,
    spanClass: "col-span-1 row-span-2",
  },
  {
    id: 4,
    title: "Minimal Concrete Arch",
    author: "@urban_arch",
    likes: "12.7K",
    comments: "98",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop&q=80",
    spanClass: "col-span-1 row-span-1",
  },
  {
    id: 5,
    title: "Nordic Coastal Fjord",
    author: "@nordic_lens",
    likes: "31.9K",
    comments: "420",
    image: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=600&auto=format&fit=crop&q=80",
    spanClass: "col-span-1 row-span-1",
  },
  {
    id: 6,
    title: "Ceramic Sculpture Study",
    author: "@clay_form",
    likes: "15.4K",
    comments: "162",
    image: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&auto=format&fit=crop&q=80",
    spanClass: "col-span-1 row-span-1 sm:col-span-2 sm:row-span-1",
  },
  {
    id: 7,
    title: "Night Sky Aurora",
    author: "@astral_voyage",
    likes: "56.1K",
    comments: "780",
    image: "https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?w=600&auto=format&fit=crop&q=80",
    isReel: true,
    spanClass: "col-span-1 row-span-1",
  },
  {
    id: 8,
    title: "Desert Dune Shadows",
    author: "@sahara_pulse",
    likes: "22.5K",
    comments: "310",
    image: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=600&auto=format&fit=crop&q=80",
    spanClass: "col-span-1 row-span-1",
  },
]

export function ExploreSection() {
  return (
    <section id="explore" className="relative py-28 sm:py-36 bg-black border-t border-white/10">
      
      {/* Ambient Lighting */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-full max-w-5xl bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-transparent blur-[140px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-blue-400">
            <Compass className="h-3 w-3" />
            <span>Curated Visual Discovery</span>
          </div>

          <h2 className="mt-4 font-sans text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">
            Explore a world of{" "}
            <span className="bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent">
              pure inspiration.
            </span>
          </h2>

          <p className="mt-4 text-base text-gray-400 sm:text-lg max-w-xl mx-auto">
            A dynamic mosaic of worldwide perspectives, rising independent artists, and curated aesthetic movements.
          </p>
        </motion.div>

        {/* Masonry Grid (portrait + landscape + square) */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ staggerChildren: 0.08 }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 auto-rows-[180px] sm:auto-rows-[240px]"
        >
          {EXPLORE_ITEMS.map((item) => (
            <motion.div
              key={item.id}
              variants={{
                hidden: { opacity: 0, scale: 0.95 },
                visible: { opacity: 1, scale: 1 },
              }}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.4 }}
              className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-[#121212] cursor-pointer shadow-lg transition-all duration-300 hover:border-pink-500/40 hover:shadow-[0_20px_40px_-15px_rgba(225,48,108,0.3)] ${item.spanClass}`}
            >
              {/* Media Image */}
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />

              {/* Reel Indicator Badge */}
              {item.isReel && (
                <div className="absolute top-3.5 right-3.5 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md border border-white/20">
                  <Play className="h-4 w-4 fill-white ml-0.5" />
                </div>
              )}

              {/* Hover Overlay: blur + scale + like count */}
              <div className="absolute inset-0 z-10 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/40 to-transparent p-5 text-white opacity-0 backdrop-blur-[2px] transition-all duration-300 group-hover:opacity-100">
                <p className="text-sm font-bold sm:text-base line-clamp-1">{item.title}</p>
                <p className="text-xs text-pink-400 font-medium">{item.author}</p>
                
                <div className="mt-3 flex items-center gap-5 text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-pink-400">
                    <Heart className="h-4 w-4 fill-pink-500" />
                    {item.likes}
                  </span>
                  <span className="flex items-center gap-1.5 text-gray-200">
                    <MessageCircle className="h-4 w-4 fill-white/80" />
                    {item.comments}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* "And millions more →" at bottom */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-14 flex justify-center"
        >
          <Link href="/register">
            <Button
              variant="outline"
              size="lg"
              className="group h-13 gap-2 rounded-2xl border-white/20 bg-white/5 px-8 font-bold text-white backdrop-blur-xl transition-all duration-300 hover:border-pink-500/50 hover:bg-white/10 hover:scale-105"
            >
              <span>And millions more</span>
              <ArrowRight className="h-4 w-4 text-pink-400 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
        </motion.div>

      </div>
    </section>
  )
}
