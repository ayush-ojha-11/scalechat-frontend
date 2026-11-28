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
