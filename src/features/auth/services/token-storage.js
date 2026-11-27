const REFRESH_TOKEN_KEY = "scalechat_refresh_token";

export function saveRefreshToken(token) {
  if (typeof window === "undefined") return;

  sessionStorage.setItem(REFRESH_TOKEN_KEY, token);
}

export function getRefreshToken() {
  if (typeof window === "undefined") return null;

  return sessionStorage.getItem(REFRESH_TOKEN_KEY);
}

export function removeRefreshToken() {
  if (typeof window === "undefined") return;

  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
}
