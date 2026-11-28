import { useCallback, useEffect, useState } from "react";

import {
  fetchSanityStays,
  type Stay,
  type StayCategory,
} from "@/data/sanity-stays";

type StayQueryInput = {
  category?: StayCategory;
  query?: string;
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
  debounceMs = 0,
}: StayQueryInput) {
  const [retryCount, setRetryCount] = useState(0);
  const normalizedQuery = query.trim();
  const key = `${category ?? ""}|${normalizedQuery}|${__DEV__}`;
  const [state, setState] = useState<StayRequestState>({
    key: "",
    retryCount: -1,
  });

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetchSanityStays({ category, query: normalizedQuery }, controller.signal)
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
  }, [category, debounceMs, key, normalizedQuery, retryCount]);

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
