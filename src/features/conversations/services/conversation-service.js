import { apiRequest } from "@/lib/api/api-client";

export async function getConversations({
  accessToken,
  limit = 20,
  cursor,
  signal,
}) {
  const params = new URLSearchParams({ limit: String(limit) });

  if (cursor) {
    params.set("cursor", cursor);
  }
  const response = await apiRequest(`/conversations?${params.toString()}`, {
    method: "GET",
    token: accessToken,
    signal,
  });

  return response.data;
}

export async function getConversationById({
  conversationId,
  accessToken,
  signal,
}) {
  const response = await apiRequest(`/conversations/${conversationId}`, {
    method: "GET",
    token: accessToken,
    signal,
  });

  return response.data.conversation;
}

export async function createDirectConversation({ targetUserId, accessToken }) {
  const response = await apiRequest("/conversations/direct", {
    method: "POST",
    token: accessToken,
    body: {
      targetUserId,
    },
  });

  return response.data.conversation;
}
