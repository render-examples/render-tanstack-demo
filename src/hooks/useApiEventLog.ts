// Derives human-readable log lines from fetch/cache lifecycle and stale timer.

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { createLogEntry, type LogEntry } from "@/components/EventLog";
import { getLabel } from "@/lib/api-label";
import { publicApiQueryKey } from "@/lib/query-keys";
import type { PublicApiPayload } from "@/lib/public-api-types";

export function useApiEventLog(
  activeUrl: string,
  options: {
    isPending: boolean;
    isError: boolean;
    error: Error | null;
    response: PublicApiPayload | undefined;
    dataUpdatedAt: number;
    staleTime: number;
  },
) {
  const queryClient = useQueryClient();
  const [logEntries, setLogEntries] = useState<LogEntry[]>([]);

  const addLog = useCallback((msg: string, type: LogEntry["type"]) => {
    setLogEntries((p) => [...p, createLogEntry(msg, type)]);
  }, []);

  const { isPending, isError, error, response, dataUpdatedAt, staleTime } = options;

  const prev = useRef({ url: "", isPending: false, isError: false, dataUpdatedAt: 0 });

  useEffect(() => {
    const p = prev.current;
    const label = getLabel(activeUrl);

    if (activeUrl && activeUrl !== p.url) {
      const cached = queryClient.getQueryData<PublicApiPayload>(publicApiQueryKey(activeUrl));
      if (cached) {
        addLog(`Cache hit for "${label}": serving from memory`, "cache");
      } else {
        addLog(`Cache miss for "${label}". Fetching…`, "fetch");
      }
      p.url = activeUrl;
    }

    if (isPending && !p.isPending && activeUrl === p.url) {
      addLog(`Refetching "${label}"…`, "fetch");
    }

    if (dataUpdatedAt && dataUpdatedAt !== p.dataUpdatedAt && response?.elapsed != null) {
      addLog(`Responded in ${response.elapsed}ms. Cached as ["api", "${label}"]`, "cache");
    }

    if (isError && !p.isError) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      const isCors = msg === "Failed to fetch" || msg.includes("NetworkError");
      if (isCors) {
        addLog(
          `CORS error for "${label}": this API blocks browser requests. Try a preset.`,
          "error",
        );
      } else {
        addLog(`Error: ${msg}`, "error");
      }
    }

    p.isPending = isPending;
    p.isError = isError;
    p.dataUpdatedAt = dataUpdatedAt;
  }, [
    activeUrl,
    isPending,
    isError,
    dataUpdatedAt,
    response,
    error,
    queryClient,
    addLog,
  ]);

  const staleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (staleTimer.current) clearTimeout(staleTimer.current);
    if (!dataUpdatedAt || !activeUrl) return;
    const remaining = staleTime - (Date.now() - dataUpdatedAt);
    if (remaining <= 0) return;
    staleTimer.current = setTimeout(() => {
      addLog(`Data marked stale (${staleTime / 1000}s exceeded)`, "stale");
    }, remaining);
    return () => {
      if (staleTimer.current) clearTimeout(staleTimer.current);
    };
  }, [dataUpdatedAt, staleTime, activeUrl, addLog]);

  const clearLog = useCallback(() => setLogEntries([]), []);

  return { logEntries, clearLog, addLog };
}
