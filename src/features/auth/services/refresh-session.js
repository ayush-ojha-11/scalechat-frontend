import { refreshSession } from "./auth-service";

let refreshPromise = null;

export function refreshSessionOnce(refreshToken) {
  if (!refreshPromise) {
    refreshPromise = refreshSession(refreshToken).finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}
