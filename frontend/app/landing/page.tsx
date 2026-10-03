import React from "react"
import { CustomCursor } from "@/components/landing/custom-cursor"
import { LoadingScreen } from "@/components/landing/loading-screen"
import { LandingNavbar } from "@/components/landing/landing-navbar"
import { HeroSection } from "@/components/landing/hero-section"
import { FeaturesSection } from "@/components/landing/features-section"
import { SocialProofSection } from "@/components/landing/social-proof-section"
import { ReelsSection } from "@/components/landing/reels-section"
import { StoriesSection } from "@/components/landing/stories-section"
import { ExploreSection } from "@/components/landing/explore-section"
import { CTASection } from "@/components/landing/cta-section"
import { LandingFooter } from "@/components/landing/landing-footer"

export const metadata = {
  title: "Instagram 2.0 — Share what inspires you",
  description:
    "Connect with people, discover new perspectives, and share the moments that matter on the next-generation visual social platform.",
}

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-black text-white selection:bg-[#E1306C] selection:text-white">
      {/* Interactive Custom Cursor */}
      <CustomCursor />

      {/* Instant Initial Load Splash Animation */}
      <LoadingScreen />

      {/* Top Sticky Header with Glassmorphism */}
      <LandingNavbar />

      {/* Main Content Sections */}
      <main className="relative">
        {/* 1. Hero Section */}
        <HeroSection />

        {/* 2. Platform Capabilities Bento Grid */}
        <FeaturesSection />

        {/* 3. Community Social Proof & Dual Continuous Marquees */}
        <SocialProofSection />

        {/* 4. Full-Bleed 60 FPS Reels Showcase (3D Fanned Mockups) */}
        <ReelsSection />

        {/* 5. Ephemeral 24h Stories Showcase */}
        <StoriesSection />

        {/* 6. Curated Explore Discovery Grid (Masonry) */}
        <ExploreSection />

        {/* 7. Animated Hue-Shift CTA */}
        <CTASection />
      </main>

      {/* Footer */}
      <LandingFooter />
    </div>
  )
}
