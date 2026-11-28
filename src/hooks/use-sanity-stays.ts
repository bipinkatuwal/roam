import { useCallback, useEffect, useState } from "react";

import {
  fetchSanityStays,
  type StayFilters,
  type StayQueryInput,
  type Stay,
  type StayCategory,
  type StaySortOrder,
} from "@/data/sanity-stays";

type UseSanityStaysInput = {
  category?: StayCategory;
  query?: string;
  filters?: StayFilters;
  softIntentTerms?: string[];
  sortBy?: StaySortOrder;
  debounceMs?: number;
};

type StayRequestState = {
  key: string;
  retryCount: number;
  data?: Stay[];
  error?: Error;
};

export function useSanityStays({
  category,
  query = "",
  filters,
  softIntentTerms,
  sortBy,
  debounceMs = 0,
}: UseSanityStaysInput) {
  const [retryCount, setRetryCount] = useState(0);
  const normalizedQuery = query.trim();
  const requestKey = JSON.stringify({
    category,
    query: normalizedQuery,
    filters,
    softIntentTerms,
    sortBy,
  });
  const key = `${requestKey}|${__DEV__}`;
  const [state, setState] = useState<StayRequestState>({
    key: "",
    retryCount: -1,
  });

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      const requestInput: StayQueryInput = {
        category,
        query: normalizedQuery,
        filters,
        softIntentTerms,
        sortBy,
      };
      fetchSanityStays(requestInput, controller.signal)
        .then((data) => setState({ key, retryCount, data }))
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          setState((current) => ({
            key,
            retryCount,
            data: current.key === key ? current.data : undefined,
            error:
              error instanceof Error
                ? error
                : new Error("An unexpected error occurred while loading stays."),
          }));
        });
    }, debounceMs);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    category,
    debounceMs,
    filters,
    key,
    normalizedQuery,
    retryCount,
    softIntentTerms,
    sortBy,
  ]);

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1);
  }, []);

  const isCurrentAttempt =
    state.key === key && state.retryCount === retryCount;
  return {
    stays: state.key === key ? state.data : undefined,
    error: isCurrentAttempt ? state.error : undefined,
    isLoading: !isCurrentAttempt,
    retry,
  };
}
