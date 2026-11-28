"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getConversations } from "../services/conversation-service";

const PAGE_SIZE = 20;

const EMPTY_RESULT = {
  accessToken: null,
  refreshKey: -1,
  conversations: [],
  pagination: {
    hasMore: false,
    nextCursor: null,
  },
  error: null,
};

export function useConversations(accessToken) {
  const [result, setResult] = useState(EMPTY_RESULT);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(null);

  useEffect(() => {
    if (!accessToken) return;

    const controller = new AbortController();

    async function loadConversations() {
      try {
        const data = await getConversations({
          accessToken,
          limit: PAGE_SIZE,
          signal: controller.signal,
        });

        setResult({
          accessToken,
          refreshKey,
          conversations: data.conversations,
          pagination: data.pagination,
          error: null,
        });
      } catch (error) {
        if (controller.signal.aborted) return;

        setResult({
          accessToken,
          refreshKey,
          conversations: [],
          pagination: {
            hasMore: false,
            nextCursor: null,
          },
          error: error.message || "Unable to load conversations.",
        });
      }
    }

    loadConversations();

    return () => controller.abort();
  }, [accessToken, refreshKey]);

  const isCurrentResult =
    result.accessToken === accessToken && result.refreshKey === refreshKey;

  const conversations = isCurrentResult ? result.conversations : [];

  const pagination = useMemo(
    () =>
      isCurrentResult
        ? result.pagination
        : { hasMore: false, nextCursor: null },
    [isCurrentResult, result.pagination],
  );

  const error = isCurrentResult ? result.error : null;
  const isLoading = Boolean(accessToken) && !isCurrentResult;

  const loadMore = useCallback(async () => {
    if (
      !accessToken ||
      !pagination.hasMore ||
      !pagination.nextCursor ||
      isLoadingMore
    ) {
      return;
    }

    setIsLoadingMore(true);
    setLoadMoreError(null);

    try {
      const data = await getConversations({
        accessToken,
        limit: PAGE_SIZE,
        cursor: pagination.nextCursor,
      });

      setResult((current) => {
        if (
          current.accessToken !== accessToken ||
          current.refreshKey !== refreshKey
        ) {
          return current;
        }

        const existingIds = new Set(
          current.conversations.map((item) => item.id),
        );

        return {
          ...current,
          conversations: [
            ...current.conversations,
            ...data.conversations.filter((item) => !existingIds.has(item.id)),
          ],
          pagination: data.pagination,
        };
      });
    } catch (error) {
      setLoadMoreError(error.message || "Unable to load more conversations.");
    } finally {
      setIsLoadingMore(false);
    }
  }, [accessToken, pagination, isLoadingMore, refreshKey]);

  const refresh = useCallback(() => {
    setRefreshKey((current) => current + 1);
    setLoadMoreError(null);
  }, []);

  return {
    conversations,
    isLoading,
    isLoadingMore,
    hasMore: pagination.hasMore,
    error: error || loadMoreError,
    loadMore,
    refresh,
  };
}
