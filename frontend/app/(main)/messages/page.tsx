"use client";

import React, { useState } from "react";
import { Send, MessageSquare } from "lucide-react";
import { ConversationsList } from "@/components/messages/conversations-list";
import { NewConversationModal } from "@/components/messages/new-conversation-modal";
import { useSocket } from "@/hooks/use-socket";

export default function MessagesPage() {
  // Initialize socket listener
  useSocket();

  const [showNewModal, setShowNewModal] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Left panel (conversations list) */}
      <div className="w-full md:w-[360px] border-r border-border flex-shrink-0 h-full">
        <ConversationsList />
      </div>

      {/* Right panel (empty state / placeholder) */}
      <div className="hidden md:flex flex-1 flex-col items-center justify-center p-8 text-center h-full select-none bg-background">
        <div className="w-24 h-24 rounded-full border-2 border-border flex items-center justify-center mb-4">
          <Send className="w-12 h-12 text-foreground -rotate-12 translate-x-0.5" />
        </div>

        <h2 className="text-xl font-bold text-foreground">Your messages</h2>
        <p className="text-sm text-muted-foreground max-w-xs mt-1 mb-5">
          Send private photos and messages to a friend or group.
        </p>

        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="px-4 py-2 rounded-xl bg-[#0095F6] hover:bg-[#0081d6] text-white text-sm font-semibold transition-colors shadow-xs cursor-pointer"
        >
          Send message
        </button>
      </div>

      {/* New Conversation Modal */}
      <NewConversationModal
        isOpen={showNewModal}
        onClose={() => setShowNewModal(false)}
      />
    </div>
  );
}
