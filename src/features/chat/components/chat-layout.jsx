"use client";

import { useState } from "react";
import { useAuth } from "@/features/auth/store/auth-context";
import { useSocket } from "@/features/realtime/hooks/use-socket";

import { ChatSidebar } from "./chat-sidebar";
import { MessagePanel } from "./message-panel";
import { MessageCircle } from "lucide-react";

export function ChatLayout() {
  const { accessToken } = useAuth();
  const { socket, status, error, isConnected } = useSocket(accessToken);

  const [selectedConversation, setSelectedConversation] = useState(null);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <ChatSidebar
        selectedConversationId={selectedConversation?.id}
        onSelectConversation={setSelectedConversation}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        {selectedConversation ? (
          <MessagePanel
            conversation={selectedConversation}
            accessToken={accessToken}
            socket={socket}
            isConnected={isConnected}
          />
        ) : (
          <div className="flex flex-1 items-center justify-center p-6">
            <div className="max-w-sm text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-3xl text-primary">
                <MessageCircle size={24} />
              </div>

              <h2 className="text-xl font-semibold text-foreground">
                Welcome to ScaleChat
              </h2>

              <p className="mt-2 text-sm leading-6 text-muted">
                Select a conversation from your sidebar to start messaging.
              </p>

              <p className="mt-4 text-xs text-muted">
                Connection:{" "}
                <span
                  className={
                    status === "connected" ? "text-green-500" : "text-red-500"
                  }
                >
                  {status}
                </span>
              </p>

              {error && (
                <p className="mt-2 text-xs text-danger">
                  {error}, Please refresh
                </p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
