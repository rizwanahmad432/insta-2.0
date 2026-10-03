"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-background text-foreground relative overflow-hidden select-none">
      {/* Background Decorative Blur Gradients */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-pink-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Floating Animated 404 & Camera Artwork */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col items-center text-center max-w-md relative z-10"
      >
        {/* Animated Broken Camera Illustration */}
        <motion.div
          animate={{ rotate: [-2, 2, -2] }}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
          className="relative mb-6"
        >
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] p-1 shadow-2xl shadow-pink-500/20">
            <div className="w-full h-full rounded-[22px] bg-card flex items-center justify-center p-4 relative">
              <svg
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full text-foreground"
              >
                {/* Camera Body */}
                <rect
                  x="15"
                  y="25"
                  width="70"
                  height="55"
                  rx="16"
                  stroke="currentColor"
                  strokeWidth="6"
                />
                {/* Lens */}
                <circle
                  cx="50"
                  cy="52.5"
                  r="18"
                  stroke="currentColor"
                  strokeWidth="6"
                />
                {/* Flash Dot */}
                <circle cx="70" cy="38" r="4" fill="currentColor" />
                {/* Fracture / Broken Line Overlay */}
                <path
                  d="M42 20 L52 46 L38 60 L62 82"
                  stroke="#EF4444"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </motion.div>

        {/* 404 Headline */}
        <motion.h1
          animate={{ y: [0, -6, 0] }}
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          className="text-7xl sm:text-8xl font-extrabold tracking-tight bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent drop-shadow-sm mb-2"
        >
          404
        </motion.h1>

        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mb-2">
          Oops! Page not found
        </h2>

        <p className="text-sm text-muted-foreground leading-relaxed mb-8 max-w-sm">
          The link you followed may be broken, or the page may have been removed or made private.
        </p>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 flex-wrap justify-center w-full">
          <Link href="/">
            <Button className="rounded-xl px-6 py-2.5 h-auto font-semibold bg-gradient-to-r from-[#8a3ab9] via-[#e95950] to-[#fccc63] text-white hover:opacity-90 shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer">
              <Home className="w-4 h-4 mr-2" />
              <span>Go Home</span>
            </Button>
          </Link>

          <Button
            variant="outline"
            onClick={() => router.back()}
            className="rounded-xl px-6 py-2.5 h-auto font-semibold border-border hover:bg-muted transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            <span>Go Back</span>
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
