"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "../store/auth-context";
import { useEffect } from "react";
import { Loading } from "@/components/ui/loading";

export function ProtectedRoute({ children }) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loading text="Checking your session..." />
      </div>
    );
  }

  return children;
}
