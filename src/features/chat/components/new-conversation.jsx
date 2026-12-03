"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search, Users } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loading } from "@/components/ui/loading";

import { useAuth } from "@/features/auth/store/auth-context";
import { useUserSearch } from "@/features/users/hooks/use-user-search";
import { createDirectConversation } from "@/features/conversations/services/conversation-service";

export function NewConversation() {
  const router = useRouter();
  const { accessToken } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [creatingUserId, setCreatingUserId] = useState(null);
  const [error, setError] = useState(null);

  const {
    users,
    isLoading,
    error: searchError,
  } = useUserSearch(searchQuery, accessToken);

  async function handleSelectUser(targetUser) {
    if (creatingUserId) return;

    setCreatingUserId(targetUser.id);
    setError(null);

    try {
      const conversation = await createDirectConversation({
        targetUserId: targetUser.id,
        accessToken,
      });

      router.push(`/chat/${conversation.id}`);
    } catch (error) {
      setError(error.message || "Unable to start conversation.");
      setCreatingUserId(null);
    }
  }

  return (
    <main className="flex h-dvh flex-col bg-background">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border bg-surface px-4 sm:px-6">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => router.push("/chat")}
          aria-label="Back to conversations"
        >
          <ArrowLeft size={20} />
        </Button>

        <div>
          <h1 className="text-base font-semibold text-foreground">
            New conversation
          </h1>
          <p className="text-xs text-muted">Find people on ScaleChat</p>
        </div>
      </header>

      {/* Search and results */}
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col overflow-hidden px-4 py-5 sm:px-6">
        <div className="shrink-0">
          <label
            htmlFor="user-search"
            className="mb-2 block text-sm font-medium text-foreground"
          >
            Search people
          </label>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />

            <Input
              id="user-search"
              type="search"
              placeholder="Enter a username..."
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setError(null);
              }}
              className="pl-10"
              autoComplete="off"
            />
          </div>

          <p className="mt-2 text-xs text-muted">
            Enter at least 2 characters to find people.
          </p>
        </div>

        {/* Results */}
        <div className="mt-5 min-h-0 flex-1 overflow-y-auto">
          {searchQuery.trim().length < 2 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <Users className="mb-3 h-10 w-10 text-muted" />
              <p className="text-sm font-medium text-foreground">
                Find someone to chat with
              </p>
              <p className="mt-1 text-xs text-muted">
                Search using their username.
              </p>
            </div>
          ) : isLoading ? (
            <div className="flex justify-center py-10">
              <Loading text="Searching people..." />
            </div>
          ) : searchError ? (
            <div className="py-8 text-center">
              <p className="text-sm text-danger">{searchError}</p>
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-center">
              <Users className="mb-3 h-9 w-9 text-muted" />
              <p className="text-sm font-medium text-foreground">
                No people found
              </p>
              <p className="mt-1 text-xs text-muted">
                Try searching with another username.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
                People ({users.length})
              </p>

              {users.map((person) => (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => handleSelectUser(person)}
                  disabled={Boolean(creatingUserId)}
                  className="flex min-h-17 w-full items-center gap-3 rounded-xl border border-border bg-surface p-3 text-left transition-colors hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Avatar
                    fallback={person.username.slice(0, 2).toUpperCase()}
                    size="md"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {person.username}
                    </p>
                    <p className="text-xs text-muted">ScaleChat user</p>
                  </div>

                  {creatingUserId === person.id ? (
                    <Loading />
                  ) : (
                    <span className="text-xs font-medium text-primary">
                      Message
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {error && (
            <p className="mt-4 text-center text-sm text-danger">{error}</p>
          )}
        </div>
      </div>
    </main>
  );
}
