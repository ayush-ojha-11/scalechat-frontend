"use client";

import { useEffect, useState } from "react";
import { searchusers } from "../services/user-service";

export function useUserSearch(query, accessToken) {
  const [result, setResult] = useState({
    query: "",
    accessToken: null,
    users: [],
    error: null,
  });

  const normalizedQuery = query.trim();

  useEffect(() => {
    if (normalizedQuery.length < 2 || !accessToken) {
      return;
    }

    const controller = new AbortController();
    let isActive = true;

    const timeoutId = setTimeout(async () => {
      try {
        const users = await searchusers({
          query: normalizedQuery,
          accessToken,
          signal: controller.signal,
        });

        if (!isActive) return;

        setResult({
          query: normalizedQuery,
          accessToken,
          users,
          error: null,
        });
      } catch (error) {
        if (!isActive || error.name === "AbortError") return;

        setResult({
          query: normalizedQuery,
          accessToken,
          users: [],
          error: error.message || "Unable to search users.",
        });
      }
    }, 300);

    return () => {
      isActive = false;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [accessToken, normalizedQuery]);

  const isCurrentResult =
    result.query === normalizedQuery && result.accessToken === accessToken;

  const isSearchEnabled = normalizedQuery.length >= 2 && Boolean(accessToken);

  return {
    users: isCurrentResult ? result.users : [],
    isLoading: isSearchEnabled && !isCurrentResult,
    error: isCurrentResult ? result.error : null,
  };
}
