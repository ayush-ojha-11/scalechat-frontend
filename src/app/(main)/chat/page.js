"use client";

import { useAuth } from "@/features/auth/store/auth-context";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";

export default function ChatPage() {
  const { user, logout, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loading text="Restoring your session..." />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted">Please log in to continue.</p>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="text-2xl font-bold">Welcome to ScaleChat</h1>

      <p className="mt-2 text-muted">Logged in as {user.username}</p>

      <Button variant="outline" className="mt-6" onClick={logout}>
        Logout
      </Button>
    </main>
  );
}
