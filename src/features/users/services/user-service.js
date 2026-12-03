import { apiRequest } from "@/lib/api/api-client";

export async function getCurrentUser(accessToken) {
  const response = await apiRequest("/users/me", {
    method: "GET",
    token: accessToken,
  });

  return response.data.user;
}

export async function searchusers({ query, accessToken, limit = 20, signal }) {
  const params = new URLSearchParams({ q: query, limit: String(limit) });

  const response = await apiRequest(`/users/search?${params.toString()}`, {
    method: "GET",
    token: accessToken,
    signal,
  });

  return response.data.users;
}
