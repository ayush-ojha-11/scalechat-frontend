import { Suspense } from "react";

import { ProtectedRoute } from "@/features/auth/components/protected-route";

import { Loading } from "@/components/ui/loading";
import { ChatLayout } from "@/features/chat/components/chat-layout";

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loading text="Checking your session..." />
        </div>
      }
    >
      <ProtectedRoute>
        <ChatLayout />
      </ProtectedRoute>
    </Suspense>
  );
}
