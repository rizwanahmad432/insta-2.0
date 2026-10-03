"use client"

import React from "react"
import { CheckCircle2, Heart, MessageCircle, Send, Bookmark, MoreHorizontal } from "lucide-react"
import { Avatar } from "@/components/ui/avatar"
import { SocialPostPreview } from "./social-post-preview"
import { StoryPreview } from "./story-preview"

const showcaseStories = [
  {
    id: 1,
    name: "lucas_photo",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    hasUnseen: true,
  },
  {
    id: 2,
    name: "elena_v",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    hasUnseen: true,
  },
  {
    id: 3,
    name: "studio.kai",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    hasUnseen: false,
  },
  {
    id: 4,
    name: "sarah_w",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    hasUnseen: true,
  },
]

export function ShowcaseSection() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Social Experience
          </p>
          <h2 className="mt-3 font-serif text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            A social experience built around people and creativity.
          </h2>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg">
            Immerse yourself in clean feeds, engaging conversations, and authentic connections.
          </p>
        </div>

        {/* Realistic Social Layout Container */}
        <div className="mt-14 mx-auto max-w-5xl rounded-[36px] border border-border/80 bg-card/60 p-4 sm:p-8 backdrop-blur-xl shadow-2xl">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            
            {/* Left: Feed & Stories Stream (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Stories Tray */}
              <div className="rounded-2xl border border-border/60 bg-card p-3 shadow-xs">
                <StoryPreview stories={showcaseStories} />
              </div>

              {/* Feed Post 1 */}
              <SocialPostPreview
                author={{
                  name: "Elena Rostova",
                  username: "elena_v",
                  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
                  location: "Kyoto, Japan",
                  verified: true,
                }}
                image="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&auto=format&fit=crop&q=80"
                caption="Early morning mist through the bamboo paths of Arashiyama 🎋 Still feels like stepping into another era."
                initialLikes={4912}
                commentsCount={268}
                timeAgo="5 HOURS AGO"
              />
            </div>

            {/* Right: Profile Widget & Comments Stream (5 Cols) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Profile Card Preview */}
              <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm">
                <div className="flex items-center gap-4">
                  <Avatar
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                    alt="Elena"
                    size="xl"
                    hasStory={true}
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-bold text-base text-foreground">Elena Rostova</h4>
                      <CheckCircle2 className="h-4 w-4 fill-primary text-white" />
                    </div>
                    <p className="text-xs text-muted-foreground">@elena_v</p>
                    <p className="mt-1 text-xs text-foreground font-medium">
                      Photographer & Visual Architect 📷
                    </p>
                  </div>
                </div>

                {/* Profile Stats */}
                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-b border-border/50 py-3 text-center">
                  <div>
                    <p className="text-sm font-bold text-foreground">342</p>
                    <p className="text-[11px] text-muted-foreground">Posts</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">48.2K</p>
                    <p className="text-[11px] text-muted-foreground">Followers</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">580</p>
                    <p className="text-[11px] text-muted-foreground">Following</p>
                  </div>
                </div>
              </div>

              {/* Realistic Comments Discussion Thread */}
              <div className="rounded-3xl border border-border/60 bg-card p-5 shadow-sm space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Recent Interactions
                </h4>

                {[
                  {
                    user: "marcus_w",
                    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
                    comment: "The lighting in the second frame is flawless!",
                    time: "12m",
                    likes: 18,
                  },
                  {
                    user: "clara.art",
                    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80",
                    comment: "That depth of field is stunning ✨",
                    time: "34m",
                    likes: 29,
                  },
                  {
                    user: "dev_tomo",
                    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&auto=format&fit=crop&q=80",
                    comment: "Visiting Kyoto next month, bookmarking this!",
                    time: "1h",
                    likes: 8,
                  },
                ].map((item, i) => (
                  <div key={i} className="flex items-start justify-between gap-3 text-xs">
                    <div className="flex items-start gap-2.5">
                      <Avatar src={item.avatar} alt={item.user} size="xs" />
                      <div>
                        <p className="text-foreground leading-snug">
                          <span className="font-bold mr-1.5">{item.user}</span>
                          <span className="text-muted-foreground">{item.comment}</span>
                        </p>
                        <span className="text-[10px] text-muted-foreground/80">{item.time}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-center shrink-0">
                      <Heart className="h-3.5 w-3.5 text-muted-foreground hover:text-primary cursor-pointer" />
                      <span className="text-[9px] text-muted-foreground mt-0.5">{item.likes}</span>
                    </div>
                  </div>
                ))}
              </div>

            </div>

          </div>
        </div>

      </div>
    </section>
  )
}
