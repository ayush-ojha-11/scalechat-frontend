"use client";

import { useParams, useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";
import { useAuth } from "@/features/auth/store/auth-context";
import { useSocket } from "@/features/realtime/hooks/use-socket";
import { useConversation } from "@/features/conversations/hooks/use-conversation";

import { ChatSidebar } from "./chat-sidebar";
import { MessagePanel } from "./message-panel";

export function ChatLayout() {
  const { accessToken } = useAuth();
  const { socket, isConnected } = useSocket(accessToken);

  const params = useParams();
  const router = useRouter();

  const conversationId = params?.conversationId || null;

  const { conversation, isLoading, error } = useConversation(
    conversationId,
    accessToken,
  );

  function handleSelectConversation(selectedConversation) {
    router.push(`/chat/${selectedConversation.id}`);
  }

  function handleBackToChats() {
    router.push("/chat");
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background">
      {/* Conversation sidebar */}
      <div
        className={`
          h-full w-full shrink-0
          md:flex md:w-80
          ${conversationId ? "hidden" : "flex"}
        `}
      >
        <ChatSidebar
          selectedConversationId={conversationId}
          onSelectConversation={handleSelectConversation}
        />
      </div>

      {/* Main chat panel */}
      <main
        className={`
          min-w-0 flex-1 flex-col
          ${conversationId ? "flex" : "hidden md:flex"}
        `}
      >
        {!conversationId ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
            <MessageCircle className="h-12 w-12 text-muted" />

            <h2 className="text-lg font-semibold">Welcome to ScaleChat</h2>

            <p className="text-sm text-muted">
              Select a conversation to start messaging.
            </p>
          </div>
        ) : isLoading ? (
          <div className="flex flex-1 items-center justify-center">
            <Loading text="Loading conversation..." />
          </div>
        ) : error || !conversation ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
            <MessageCircle className="h-10 w-10 text-muted" />

            <h2 className="text-lg font-semibold">Conversation unavailable</h2>

            <p className="max-w-sm text-sm text-muted">
              {error ||
                "This conversation could not be found or you don't have access to it."}
            </p>

            <Button variant="outline" onClick={handleBackToChats}>
              Back to conversations
            </Button>
          </div>
        ) : (
          <MessagePanel
            key={conversation.id}
            conversation={conversation}
            accessToken={accessToken}
            socket={socket}
            isConnected={isConnected}
            onBack={handleBackToChats}
          />
        )}
      </main>
    </div>
  );
}
