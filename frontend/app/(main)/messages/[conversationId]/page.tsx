"use client";

import React, { use } from "react";
import { useRouter } from "next/navigation";
import { ConversationsList } from "@/components/messages/conversations-list";
import { ChatWindow } from "@/components/messages/chat-window";
import { useSocket } from "@/hooks/use-socket";

interface MessageConversationPageProps {
  params: Promise<{ conversationId: string }>;
}

export default function MessageConversationPage({
  params,
}: MessageConversationPageProps) {
  const { conversationId } = use(params);
  const router = useRouter();

  // Initialize socket listener
  useSocket();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Left panel (conversations list) */}
      <div className="hidden md:block w-[360px] border-r border-border flex-shrink-0 h-full">
        <ConversationsList activeConversationId={conversationId} />
      </div>

      {/* Right panel (chat window) */}
      <div className="w-full md:flex-1 h-full min-w-0">
        <ChatWindow
          conversationId={conversationId}
          onBack={() => router.push("/messages")}
        />
      </div>
    </div>
  );
}
