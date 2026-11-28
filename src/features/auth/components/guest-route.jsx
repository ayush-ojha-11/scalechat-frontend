"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "../store/auth-context";
import { useEffect } from "react";
import { Loading } from "@/components/ui/loading";

export function GuestRoute({ children }) {
  const router = useRouter();

  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/chat");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loading text="Checking your session..." />
      </div>
    );
  }

  if (isAuthenticated) {
    return null;
  }

  return children;
}
