import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

function formatConversationTime(dateValue) {
  if (!dateValue) return "";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();

  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }

  return date.toLocaleDateString([], {
    day: "numeric",
    month: "short",
  });
}

export function ConversationItem({
  conversation,
  currentUserId,
  isSelected,
  onClick,
}) {
  const otherParticipants = conversation.participants.filter(
    (participant) => participant.id !== currentUserId,
  );

  const username =
    otherParticipants.map((participant) => participant.username).join(", ") ||
    "Conversation";

  const lastMessage = conversation.last_message_content || "No messages yet";

  const messagePreview =
    conversation.last_message_sender_id === currentUserId
      ? `You: ${lastMessage}`
      : lastMessage;

  const timestamp =
    conversation.last_message_created_at || conversation.last_activity_at;

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onClick}
      className={`flex h-auto w-full items-center justify-start gap-3 rounded-xl p-3 text-left ${
        isSelected ? "bg-secondary" : ""
      }`}
    >
      <Avatar fallback={username.slice(0, 2).toUpperCase()} size="md" />

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-semibold text-foreground">
            {username}
          </p>

          <span className="shrink-0 text-xs text-muted">
            {formatConversationTime(timestamp)}
          </span>
        </div>

        <p className="mt-1 truncate text-xs text-muted">{messagePreview}</p>
      </div>
    </Button>
  );
}
