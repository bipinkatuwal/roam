import { useCallback, useEffect, useState } from "react";

import {
  fetchSanityStayDetails,
  type StayDetails,
} from "@/data/sanity-stays";

type StayDetailsRequestState = {
  key: string;
  retryCount: number;
  stay?: StayDetails | null;
  error?: Error;
};

export function useSanityStayDetails(id: string) {
  const [retryCount, setRetryCount] = useState(0);
  const requestKey = id.trim();
  const [state, setState] = useState<StayDetailsRequestState>({
    key: "",
    retryCount: -1,
  });

  useEffect(() => {
    const controller = new AbortController();
    fetchSanityStayDetails(requestKey, controller.signal)
      .then((stay) => setState({ key: requestKey, retryCount, stay }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState((current) => ({
          key: requestKey,
          retryCount,
          stay: current.key === requestKey ? current.stay : undefined,
          error:
            error instanceof Error
              ? error
              : new Error("An unexpected error occurred while loading this stay."),
        }));
      });

    return () => controller.abort();
  }, [requestKey, retryCount]);

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1);
  }, []);

  const isCurrentAttempt =
    state.key === requestKey && state.retryCount === retryCount;
  return {
    stay: state.key === requestKey ? state.stay : undefined,
    error: isCurrentAttempt ? state.error : undefined,
    isLoading: !isCurrentAttempt,
    retry,
  };
}
