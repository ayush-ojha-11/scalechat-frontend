"use client";

import { useState } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth/store/auth-context";

import { ConversationList } from "./conversation-list";

export function ChatSidebar({ selectedConversationId, onSelectConversation }) {
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <aside className="flex h-full w-full min-w-0 flex-col border-r border-border bg-surface md:w-80">
      <div className="flex h-16 shrink-0 items-center border-b border-border px-4 sm:px-5">
        <Link
          href="/chat"
          className="text-xl font-bold tracking-tight text-foreground"
        >
          Scale<span className="text-primary">Chat</span>
        </Link>
      </div>

      <div className="shrink-0 border-b border-border p-3 sm:p-4">
        <Input
          type="search"
          placeholder="Search conversations..."
          aria-label="Search conversations"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
        />
      </div>

      <div className="min-h-0 flex-1">
        <ConversationList
          selectedConversationId={selectedConversationId}
          onSelectConversation={onSelectConversation}
          searchQuery={searchQuery}
        />
      </div>

      <div className="flex shrink-0 items-center gap-2 border-t border-border p-3 sm:gap-3 sm:p-4">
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

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={logout}
          className="shrink-0 gap-1.5 px-2 text-red-600 sm:px-3"
          aria-label="Logout"
        >
          <LogOut size={16} />
          <span>Logout</span>
        </Button>
      </div>
    </aside>
  );
}
