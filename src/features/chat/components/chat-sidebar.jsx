"use client";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth/store/auth-context";
import { ConversationList } from "./conversation-list";

export function ChatSidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-r border-border bg-surface">
      {/* Branding */}
      <div className="flex h-16 items-center justify-between border-b border-border px-5">
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          Scale<span className="text-primary">Chat</span>
        </h1>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="More options"
        >
          ⋯
        </Button>
      </div>

      {/* Search */}
      <div className="border-b border-border p-4">
        <Input
          type="search"
          placeholder="Search conversations..."
          aria-label="Search conversations"
        />
      </div>

      {/* Conversation list */}
      <ConversationList />

      {/* User profile */}
      <div className="mt-auto flex items-center gap-3 border-t border-border p-4">
        <Avatar
          fallback={user?.username?.slice(0, 2).toUpperCase() || "U"}
          size="md"
        />

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">
            {user?.username || "User"}
          </p>

          <p className="truncate text-xs text-muted">{user?.email || ""}</p>
        </div>

        <Button type="button" variant="ghost" size="sm" onClick={logout}>
          Logout
        </Button>
      </div>
    </aside>
  );
}
