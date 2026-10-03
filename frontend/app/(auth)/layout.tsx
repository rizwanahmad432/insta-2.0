"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Camera, Heart, MessageCircle } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-screen w-screen overflow-hidden grid grid-cols-1 lg:grid-cols-2">
      {/* ━━━━━━━━━━━━━━━━━━━━
          LEFT PANEL (lg:block hidden) — fixed height, no scroll
          ━━━━━━━━━━━━━━━━━━━━ */}
      <div className="hidden lg:flex flex-col h-screen overflow-hidden relative bg-gradient-to-br from-[#F09433] via-[#DC2743] to-[#833AB4] select-none">
        {/* Layer 2 — Animated mesh overlay */}
        {/* Circle 1 */}
        <motion.div
          animate={{
            x: [0, 30, 0],
            y: [0, 40, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute -top-[10%] -left-[10%] w-96 h-96 rounded-full bg-white/10 blur-3xl"
        />

        {/* Circle 2 */}
        <motion.div
          animate={{
            x: [0, -20, 0],
            y: [0, -30, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute bottom-[10%] -right-[5%] w-80 h-80 rounded-full bg-purple-400/20 blur-3xl"
        />

        {/* Circle 3 */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-pink-300/15 blur-3xl"
        />

        {/* Layer 3 — Grid pattern */}
        <div className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-100" />

        {/* CONTENT (relative z-10, full height flex col) */}
        <div className="relative z-10 flex flex-col justify-between h-full py-6">
          {/* TOP (px-8 pt-2) */}
          <div className="px-8">
            <Link href="/" className="inline-flex items-center gap-3">
              <Camera className="h-7 w-7 text-white stroke-[2.2]" />
              <span className="text-white font-black text-2xl tracking-tight font-sans">
                InstaClone
              </span>
            </Link>
          </div>

          {/* CENTER (flex-1 flex flex-col justify-center px-10) */}
          <div className="flex flex-col justify-center px-10 my-auto">
            {/* HEADLINE */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="text-3xl xl:text-4xl font-black text-white leading-tight"
              style={{ textShadow: "0 2px 20px rgba(0,0,0,0.3)" }}
            >
              Share your world. <br />
              Connect your story.
            </motion.h1>

            {/* SUBTEXT */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
              className="text-white/80 text-sm mt-2 max-w-md leading-relaxed"
            >
              Join millions sharing moments, reels, and stories every single day.
            </motion.p>

            {/* FLOATING CARDS (relative container) */}
            <div className="relative w-full max-w-[420px] h-[300px] mt-6">
              {/* CARD 3 — Stories row (top-right area) */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6, delay: 1.1, ease: "easeOut" }}
                className="absolute top-0 right-2 z-20 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-3 py-1.5 shadow-lg"
              >
                <p className="text-white/60 text-[9px] tracking-widest font-bold mb-1.5 uppercase">
                  STORIES
                </p>
                <div className="flex items-center gap-1.5">
                  {[
                    "from-amber-400 to-rose-500",
                    "from-rose-500 to-purple-600",
                    "from-purple-500 to-blue-500",
                    "from-yellow-400 to-pink-500",
                  ].map((grad, i) => (
                    <div
                      key={i}
                      className="w-7 h-7 rounded-full p-[1.5px] bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888]"
                    >
                      <div className={`w-full h-full rounded-full bg-gradient-to-br ${grad} border border-black/40`} />
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* CARD 1 — Post Preview (center-left area) */}
              <motion.div
                initial={{ x: -60, opacity: 0 }}
                animate={{
                  x: 0,
                  opacity: 1,
                  y: [-8, 8, -8],
                }}
                transition={{
                  x: { duration: 0.8, delay: 0.6, ease: "easeOut" },
                  opacity: { duration: 0.8, delay: 0.6 },
                  y: { duration: 4, repeat: Infinity, ease: "easeInOut" },
                }}
                className="absolute left-2 top-4 z-10 w-[220px] bg-white/15 backdrop-blur-xl border border-white/25 rounded-2xl p-2.5 shadow-[0_20px_60px_rgba(0,0,0,0.3)]"
              >
                {/* Header Row */}
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] p-[1px]">
                    <div className="w-full h-full rounded-full bg-gradient-to-br from-amber-300 to-pink-500 border border-black/30" />
                  </div>
                  <div>
                    <p className="text-white text-[11px] font-bold leading-tight">
                      sophia.lens ✦
                    </p>
                    <p className="text-white/60 text-[9px] leading-tight">
                      Santorini, Greece
                    </p>
                  </div>
                </div>

                {/* Image Placeholder */}
                <div className="h-24 rounded-xl mt-2 bg-gradient-to-br from-purple-400/40 to-pink-400/40 flex items-center justify-center border border-white/10">
                  <span className="text-white/60 text-[9px] tracking-widest font-bold uppercase drop-shadow-sm">
                    GOLDEN HOUR GLOW
                  </span>
                </div>

                {/* Action Row */}
                <div className="flex items-center justify-between text-white text-[11px] mt-2 pt-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs leading-none">❤️</span>
                    <MessageCircle className="h-3 w-3 text-white/90" />
                  </div>
                  <span className="text-white text-[11px] font-medium">12.4k likes</span>
                </div>
              </motion.div>

              {/* CARD 2 — Notification (bottom-right of card 1, overlap slightly) */}
              <motion.div
                initial={{ y: 40, opacity: 0 }}
                animate={{
                  opacity: 1,
                  y: [8, -8, 8],
                }}
                transition={{
                  opacity: { duration: 0.8, delay: 0.9 },
                  y: { duration: 5, repeat: Infinity, ease: "easeInOut" },
                }}
                className="absolute right-4 bottom-2 z-20 w-[190px] bg-black/40 backdrop-blur-xl border border-white/15 rounded-2xl px-2.5 py-1.5 shadow-[0_10px_40px_rgba(0,0,0,0.4)]"
              >
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] shrink-0" />
                  <p className="text-white text-[11px] font-medium leading-tight truncate">
                    alex_visuals followed you
                  </p>
                  <span className="text-white/50 text-[9px] ml-auto shrink-0">
                    2m
                  </span>
                </div>
              </motion.div>
            </div>
          </div>

          {/* BOTTOM (px-8 pb-2) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
            className="px-8 flex items-center gap-2 text-white/80 text-xs"
          >
            {/* 5 Tiny Overlapping Avatars */}
            <div className="flex -space-x-1.5 shrink-0">
              {[
                "from-amber-400 to-rose-500",
                "from-rose-500 to-purple-600",
                "from-purple-500 to-indigo-500",
                "from-indigo-500 to-teal-400",
                "from-yellow-400 to-pink-500",
              ].map((grad, idx) => (
                <div
                  key={idx}
                  className={`w-5 h-5 rounded-full bg-gradient-to-br ${grad} border border-[#DC2743]`}
                />
              ))}
            </div>

            <span className="ml-2 font-medium">50,000+ creators worldwide</span>
            <span className="text-white/40">•</span>
            <span className="font-medium">⭐ 4.9/5 rating</span>
          </motion.div>
        </div>
      </div>

      {/* ━━━━━━━━━━━━━━━━━━━━
          RIGHT PANEL — fixed height, no scroll
          ━━━━━━━━━━━━━━━━━━━━ */}
      <div className="relative flex items-center justify-center h-screen overflow-hidden bg-background text-foreground px-6">
        {/* THEME TOGGLE: absolute top-4 right-4 ghost button */}
        <div className="absolute top-4 right-4 z-30">
          <ThemeToggle />
        </div>

        {/* Form Container (No page-level scroll, perfectly centered) */}
        {children}
      </div>
    </div>
  );
}
