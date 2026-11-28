import { apiRequest } from "@/lib/api/api-client";

export async function getMessages({
  conversationId,
  accessToken,
  limit = 50,
  cursor,
  signal,
}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) {
    params.set("cursor", cursor);
  }

  const response = await apiRequest(
    `/conversations/${conversationId}/messages?${params.toString()}`,
    { method: "GET", token: accessToken, signal },
  );

  return response.data;
}

export async function sendMessage({ conversationId, accessToken, content }) {
  const response = await apiRequest(
    `/conversations/${conversationId}/messages`,
    { method: "POST", token: accessToken, body: { content } },
  );

  return response.data;
}
