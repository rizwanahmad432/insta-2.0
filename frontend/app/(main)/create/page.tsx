"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { CreatePostModal } from "@/components/post/create-post-modal";

export default function CreatePostPage() {
  const router = useRouter();

  return (
    <div className="flex items-center justify-center min-h-[80vh] w-full">
      <CreatePostModal
        isOpen={true}
        onClose={() => {
          if (window.history.length > 2) {
            router.back();
          } else {
            router.push("/");
          }
        }}
      />
    </div>
  );
}
