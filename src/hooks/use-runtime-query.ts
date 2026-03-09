"use client";

import { useEffect, useRef, useState } from "react";

import type { ApiResult } from "@/lib/ui/digipals-data";

export type QueryStatus = "default" | "loading" | "success" | "error";

type QueryState<T> = {
  status: QueryStatus;
  data: T | null;
  error: string | null;
  isDemo: boolean;
};

type UseRuntimeQueryOptions<T> = {
  queryKey: string;
  loader: () => Promise<ApiResult<T>>;
};

export function useRuntimeQuery<T>({
  queryKey,
  loader,
}: UseRuntimeQueryOptions<T>) {
  const [state, setState] = useState<QueryState<T>>({
    status: "default",
    data: null,
    error: null,
    isDemo: false,
  });
  const requestIdRef = useRef(0);
  const loaderRef = useRef(loader);

  useEffect(() => {
    loaderRef.current = loader;
  }, [loader]);

  const execute = async () => {
    const requestId = ++requestIdRef.current;
    await Promise.resolve();

    if (requestId !== requestIdRef.current) {
      return;
    }

    setState((current) => ({
      ...current,
      status: "loading",
      error: null,
    }));

    try {
      const result = await loaderRef.current();

      if (requestId !== requestIdRef.current) {
        return;
      }

      setState({
        status: "success",
        data: result.data,
        error: null,
        isDemo: result.isDemo,
      });
    } catch (error) {
      if (requestId !== requestIdRef.current) {
        return;
      }

      setState({
        status: "error",
        data: null,
        error:
          error instanceof Error
            ? error.message
            : "データの取得に失敗しました。",
        isDemo: false,
      });
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void execute();
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
      requestIdRef.current += 1;
    };
  }, [queryKey]);

  return {
    ...state,
    retry: () => void execute(),
  };
}
