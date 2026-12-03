import { Suspense } from "react";

import { ProtectedRoute } from "@/features/auth/components/protected-route";
import { Loading } from "@/components/ui/loading";
import { NewConversation } from "@/features/chat/components/new-conversation";

export default function NewConversationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loading text="Loading..." />
        </div>
      }
    >
      <ProtectedRoute>
        <NewConversation />
      </ProtectedRoute>
    </Suspense>
  );
}
