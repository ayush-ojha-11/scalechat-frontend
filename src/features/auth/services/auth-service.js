import { apiRequest } from "@/lib/api/api-client";

export function registerUser({ username, email, password }) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: {
      username,
      email,
      password,
    },
  });
}

export function loginUser({ email, password }) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: {
      email,
      password,
    },
  });
}

export function refreshSession(refreshToken) {
  return apiRequest("/auth/refresh", {
    method: "POST",
    body: {
      refreshToken,
    },
  });
}

export function logoutUser(refreshToken) {
  return apiRequest("/auth/logout", {
    method: "POST",
    body: {
      refreshToken,
    },
  });
}
