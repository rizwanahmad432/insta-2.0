"use client";

import React from "react";
import { ReelsFeed } from "@/components/reels/reels-feed";

export default function ReelsPage() {
  return (
    <div className="w-full h-screen overflow-hidden flex items-center justify-center">
      <ReelsFeed />
    </div>
  );
}
