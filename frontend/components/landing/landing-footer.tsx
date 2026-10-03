"use client"

import React from "react"
import Link from "next/link"
import { Sparkles, Heart } from "lucide-react"

export function LandingFooter() {
  return (
    <footer className="relative bg-black pt-20 pb-12 overflow-hidden">
      
      {/* Subtle Top Border Gradient */}
      <div 
        className="absolute top-0 left-0 right-0 h-[1px]"
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(240,148,51,0.5) 20%, rgba(220,39,67,0.8) 50%, rgba(188,24,136,0.5) 80%, transparent 100%)"
        }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          
          {/* Logo + Tagline (Left Column - Span 4) */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="group inline-flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] p-2 text-white shadow-md shadow-pink-500/25 transition-transform group-hover:scale-105">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-full w-full stroke-white"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" strokeWidth="2.5" />
                </svg>
              </div>
              <span className="text-2xl font-black tracking-tight text-white font-sans">
                InstaClone <span className="bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent">2.0</span>
              </span>
            </Link>

            <p className="text-sm text-gray-400 max-w-sm leading-relaxed">
              The next-generation visual social network engineered for authentic creativity, fluid interactions, and expressive storytelling.
            </p>

            <div className="pt-2 flex items-center gap-2 text-xs text-gray-500">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
              <span>All systems operational • v2.4.0-beta</span>
            </div>
          </div>

          {/* 4 Column Links Grid (Right - Span 8) */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            
            {/* Col 1: Product */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Product</h4>
              <ul className="space-y-2.5 text-sm text-gray-400">
                <li><a href="#features" className="hover:text-white transition-colors">Visual Feeds</a></li>
                <li><a href="#stories" className="hover:text-white transition-colors">Stories 24h</a></li>
                <li><a href="#reels" className="hover:text-white transition-colors">Reels 60 FPS</a></li>
                <li><a href="#explore" className="hover:text-white transition-colors">Explore Grid</a></li>
              </ul>
            </div>

            {/* Col 2: Creators */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Creators</h4>
              <ul className="space-y-2.5 text-sm text-gray-400">
                <li><Link href="/register" className="hover:text-white transition-colors">Creator Studio</Link></li>
                <li><a href="#community" className="hover:text-white transition-colors">Testimonials</a></li>
                <li><Link href="/register" className="hover:text-white transition-colors">Monetization</Link></li>
                <li><Link href="/register" className="hover:text-white transition-colors">Verification</Link></li>
              </ul>
            </div>

            {/* Col 3: Resources */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Resources</h4>
              <ul className="space-y-2.5 text-sm text-gray-400">
                <li><Link href="/login" className="hover:text-white transition-colors">Documentation</Link></li>
                <li><Link href="/login" className="hover:text-white transition-colors">API & Webhooks</Link></li>
                <li><Link href="/login" className="hover:text-white transition-colors">Brand Assets</Link></li>
                <li><Link href="/login" className="hover:text-white transition-colors">Community Guild</Link></li>
              </ul>
            </div>

            {/* Col 4: Legal */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Legal</h4>
              <ul className="space-y-2.5 text-sm text-gray-400">
                <li><Link href="/login" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/login" className="hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link href="/login" className="hover:text-white transition-colors">Security Rules</Link></li>
                <li><Link href="/login" className="hover:text-white transition-colors">Cookie Preferences</Link></li>
              </ul>
            </div>

          </div>

        </div>

        {/* Bottom Bar: Copyright, Made with Heart, Social Icons */}
        <div className="mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} Instagram 2.0. All rights reserved.
          </p>

          <p className="text-xs text-gray-400 flex items-center gap-1">
            Made with <Heart className="h-3.5 w-3.5 text-pink-500 fill-pink-500" /> for creators around the world
          </p>

          {/* Social Icons Row (Instagram, Twitter/X, GitHub) */}
          <div className="flex items-center gap-4 text-gray-400">
            {/* Instagram */}
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="p-2 rounded-xl bg-white/5 border border-white/10 hover:text-white hover:border-pink-500/50 hover:bg-white/10 transition-all"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>

            {/* X / Twitter */}
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X (formerly Twitter)"
              className="p-2 rounded-xl bg-white/5 border border-white/10 hover:text-white hover:border-pink-500/50 hover:bg-white/10 transition-all"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>

            {/* GitHub */}
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="p-2 rounded-xl bg-white/5 border border-white/10 hover:text-white hover:border-pink-500/50 hover:bg-white/10 transition-all"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
              </svg>
            </a>
          </div>

        </div>

      </div>
    </footer>
  )
}
