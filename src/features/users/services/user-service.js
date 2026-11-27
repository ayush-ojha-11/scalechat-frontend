import { apiRequest } from "@/lib/api/api-client";

export async function getCurrentUser(accessToken) {
  const response = await apiRequest("/users/me", {
    method: "GET",
    token: accessToken,
  });

  return response.data.user;
}
