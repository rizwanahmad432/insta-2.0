"use client"

import React from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { Star, Sparkles, CheckCircle2 } from "lucide-react"

interface Testimonial {
  name: string
  handle: string
  role: string
  avatar: string
  quote: string
  verified?: boolean
}

const ROW_1: Testimonial[] = [
  {
    name: "Elena Rostova",
    handle: "@elena_v",
    role: "Architectural Photographer",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    quote: "The visual clarity on InstaClone is unmatched. Photos render with crisp fidelity without aggressive compression.",
    verified: true,
  },
  {
    name: "Marcus Wright",
    handle: "@marcus_lens",
    role: "Street & Travel Creator",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    quote: "The 60 FPS Reels experience is buttery smooth. The community engagement feels authentic and human again.",
    verified: true,
  },
  {
    name: "Aria Chen",
    handle: "@ariachen",
    role: "Digital Artist & Animator",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    quote: "Dark theme by default with these glowing accents makes every art piece pop like a gallery exhibition.",
    verified: false,
  },
  {
    name: "Kaito Tanaka",
    handle: "@kaito_visuals",
    role: "Cinematographer",
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    quote: "Finally a platform that treats vertical video as an art form rather than a frantic dopamine roulette.",
    verified: true,
  },
  {
    name: "Sofia Morales",
    handle: "@sofiam",
    role: "Fashion Editorial",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    quote: "The ephemeral stories tray and instant direct messages create intimacy with my core supporters.",
    verified: true,
  },
  {
    name: "David Kim",
    handle: "@davidk_film",
    role: "Documentary Director",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    quote: "The interface gets completely out of your way. Minimalist, fast, and remarkably responsive.",
    verified: false,
  },
  {
    name: "Maya Lin",
    handle: "@maya_arch",
    role: "Design Studio Lead",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    quote: "Bento grid layout and real-time interactions make InstaClone feel like the future of social web apps.",
    verified: true,
  },
  {
    name: "Liam O'Connor",
    handle: "@liam_cinema",
    role: "Aerial Videographer",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    quote: "Switching from standard platforms to this felt like jumping straight from 1080p to 8K OLED.",
    verified: true,
  },
]

const ROW_2: Testimonial[] = [
  {
    name: "Chloe Dupont",
    handle: "@chloedupont",
    role: "Visual Essayist",
    avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80",
    quote: "Engagement here is thoughtful. People actually leave meaningful comments on craft and lighting.",
    verified: true,
  },
  {
    name: "Devon Vance",
    handle: "@devon_v",
    role: "Sound & Audio Producer",
    avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
    quote: "The sound tagging system for Reels gives credit where credit is due. Creators are loving it.",
    verified: false,
  },
  {
    name: "Zoe Martinez",
    handle: "@zoe_designs",
    role: "Brand Identity Designer",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    quote: "The glassmorphic aesthetics and subtle micro-animations set a brand-new benchmark for web UX.",
    verified: true,
  },
  {
    name: "Leo Sterling",
    handle: "@leosterling",
    role: "Portrait Specialist",
    avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80",
    quote: "Color grading stays true. You don't have to fight strange compression artifacts destroying shadows.",
    verified: true,
  },
  {
    name: "Hannah Becker",
    handle: "@hannah_b",
    role: "Food & Lifestyle Curator",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    quote: "Stories that disappear after 24 hours feel fun and low-pressure again. Just everyday spontaneous life.",
    verified: false,
  },
  {
    name: "Tariq Mansour",
    handle: "@tariq_m",
    role: "Landscape Explorer",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    quote: "The explore algorithm recommends work based on visual aesthetic and craft, not sensationalism.",
    verified: true,
  },
  {
    name: "Serena Walsh",
    handle: "@serenawalsh",
    role: "Editorial Stylist",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    quote: "A gorgeous sanctuary away from cluttered ad-heavy platforms. Clean, pure visual inspiration.",
    verified: true,
  },
  {
    name: "Julian Rivera",
    handle: "@julian_r",
    role: "Motion Graphics Artist",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    quote: "Building my creator audience on InstaClone has been the single highest ROI for my portfolio this year.",
    verified: true,
  },
]

function TestimonialCard({ item }: { item: Testimonial }) {
  return (
    <div className="w-[360px] sm:w-[400px] shrink-0 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-lg transition-colors hover:border-pink-500/40 hover:bg-white/[0.08]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative h-11 w-11 rounded-full overflow-hidden border border-white/20">
            <Image
              src={item.avatar}
              alt={item.name}
              fill
              sizes="44px"
              className="object-cover"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-bold text-white leading-none">{item.name}</p>
              {item.verified && (
                <CheckCircle2 className="h-3.5 w-3.5 fill-pink-500 text-black" />
              )}
            </div>
            <p className="text-xs text-gray-400 mt-1">{item.handle} • {item.role}</p>
          </div>
        </div>

        <div className="flex text-amber-400">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="h-3 w-3 fill-amber-400" />
          ))}
        </div>
      </div>

      <p className="mt-4 text-sm text-gray-300 leading-relaxed italic">
        &ldquo;{item.quote}&rdquo;
      </p>
    </div>
  )
}

export function SocialProofSection() {
  return (
    <section id="community" className="relative py-28 sm:py-36 bg-black overflow-hidden border-t border-white/10">
      
      {/* Background Glow */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-[400px] w-[800px] rounded-full bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-transparent blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-purple-400">
            <Sparkles className="h-3 w-3" />
            <span>Community Proof</span>
          </div>

          <h2 className="mt-4 font-sans text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">
            Loved by creators{" "}
            <span className="bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent">
              worldwide.
            </span>
          </h2>
          <p className="mt-4 text-base text-gray-400 sm:text-lg">
            Join thousands of visual artists, photographers, filmmakers, and digital curators who made the switch.
          </p>
        </motion.div>

      </div>

      {/* Marquee Row 1 (Scrolling Left - Pure CSS continuous marquee, doesn't stop on hover) */}
      <div className="relative w-full overflow-hidden mask-linear">
        <div className="animate-marquee flex gap-6 pb-6">
          {/* Double items to enable seamless infinite loop */}
          {ROW_1.concat(ROW_1).map((item, idx) => (
            <TestimonialCard key={`row1-${idx}`} item={item} />
          ))}
        </div>
      </div>

      {/* Marquee Row 2 (Scrolling Right - Opposite Direction) */}
      <div className="relative w-full overflow-hidden mt-2">
        <div className="animate-marquee-reverse flex gap-6">
          {ROW_2.concat(ROW_2).map((item, idx) => (
            <TestimonialCard key={`row2-${idx}`} item={item} />
          ))}
        </div>
      </div>

    </section>
  )
}
