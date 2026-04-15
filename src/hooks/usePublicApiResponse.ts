// useMutation + queryClient: fetch by URL, cache, refetch/invalidate/clear.

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { fetchApi } from "@/lib/fetch-api";
import type { PublicApiPayload } from "@/lib/public-api-types";
import { publicApiQueryKey } from "@/lib/query-keys";

type MutateVars = { url: string; force?: boolean };

export type PublicApiQueryState = {
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  isSuccess: boolean;
  dataUpdatedAt: number;
  errorMessage?: string;
  isCorsError?: boolean;
  fetchTimeMs?: number;
};

export function usePublicApiResponse(
  staleTimeMs: number,
  initialUrl: string,
  activeUrl: string,
) {
  const queryClient = useQueryClient();
  const staleRef = useRef(staleTimeMs);
  staleRef.current = staleTimeMs;

  const { mutate, ...mutation } = useMutation({
    mutationFn: async ({ url, force }: MutateVars): Promise<PublicApiPayload> => {
      const key = publicApiQueryKey(url);
      if (!force) {
        const existing = queryClient.getQueryData<PublicApiPayload>(key);
        if (existing && Date.now() - existing.updatedAt < staleRef.current) {
          return existing;
        }
      }
      const r = await fetchApi(url);
      const payload: PublicApiPayload = { ...r, updatedAt: Date.now() };
      queryClient.setQueryData(key, payload);
      return payload;
    },
  });

  const initRef = useRef(false);
  useEffect(() => {
    if (!initialUrl || initRef.current) return;
    initRef.current = true;
    mutate({ url: initialUrl });
  }, [initialUrl, mutate]);

  const fetchUrl = useCallback(
    (url: string) => {
      mutate({ url });
    },
    [mutate],
  );

  const refetchUrl = useCallback(
    (url: string) => {
      mutate({ url, force: true });
    },
    [mutate],
  );

  const invalidateUrl = useCallback(
    (url: string) => {
      queryClient.removeQueries({ queryKey: publicApiQueryKey(url) });
      mutate({ url });
    },
    [queryClient, mutate],
  );

  const clearAllCache = useCallback(() => {
    queryClient.clear();
    mutation.reset();
  }, [queryClient, mutation]);

  const derived = useMemo(() => {
    const v = mutation.variables;
    const matches = Boolean(activeUrl && v?.url === activeUrl);
    const err = mutation.isError && matches ? mutation.error : null;
    const response =
      mutation.isSuccess && matches && mutation.data ? mutation.data : undefined;

    const isCorsError =
      err instanceof Error
      && (err.message === "Failed to fetch" || err.message.includes("NetworkError"));

    const queryState: PublicApiQueryState = {
      isLoading: Boolean(mutation.isPending && matches && mutation.data === undefined),
      isFetching: Boolean(mutation.isPending && matches),
      isError: Boolean(mutation.isError && matches),
      isSuccess: Boolean(mutation.isSuccess && matches),
      dataUpdatedAt: response?.updatedAt ?? 0,
      errorMessage: err instanceof Error ? err.message : undefined,
      isCorsError,
      fetchTimeMs: response?.elapsed,
    };

    const activeError =
      err instanceof Error ? err : err ? new Error(String(err)) : null;

    return {
      queryState,
      activeResponse: response,
      activeError: matches ? activeError : null,
    };
  }, [
    activeUrl,
    mutation.data,
    mutation.error,
    mutation.isError,
    mutation.isPending,
    mutation.isSuccess,
    mutation.variables,
  ]);

  return {
    queryClient,
    fetchUrl,
    refetchUrl,
    invalidateUrl,
    clearAllCache,
    queryState: derived.queryState,
    activeResponse: derived.activeResponse,
    activeError: derived.activeError,
  };
}
