// Status pills, stale time picker, Refetch / Invalidate / Clear cache.

import { useEffect, useState } from "react";
import { Button } from "render-dds";

const staleOpts = [
  { label: "5s", value: 5_000 },
  { label: "30s", value: 30_000 },
  { label: "1m", value: 60_000 },
  { label: "5m", value: 300_000 },
];

type QueryState = {
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  isSuccess: boolean;
  dataUpdatedAt: number;
  errorMessage?: string;
  isCorsError?: boolean;
  fetchTimeMs?: number;
};

export function ControlsBar({
  queryState,
  staleTime,
  url,
  onStaleTimeChange,
  onRefetch,
  onInvalidate,
  onClearCache,
}: {
  queryState: QueryState;
  staleTime: number;
  url: string;
  onStaleTimeChange: (ms: number) => void;
  onRefetch: () => void;
  onInvalidate: () => void;
  onClearCache: () => void;
}) {
  const [elapsed, setElapsed] = useState("-");
  const [isStale, setIsStale] = useState(false);

  useEffect(() => {
    if (!queryState.dataUpdatedAt) { setElapsed("-"); setIsStale(false); return; }
    function tick() {
      const diff = Date.now() - queryState.dataUpdatedAt;
      setIsStale(diff > staleTime);
      if (diff < 1000) setElapsed("just now");
      else if (diff < 60_000) setElapsed(`${Math.floor(diff / 1000)}s ago`);
      else setElapsed(`${Math.floor(diff / 60_000)}m ago`);
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [queryState.dataUpdatedAt, staleTime]);

  if (queryState.isError) {
    return (
      <div className="space-y-3 rounded-none border border-red-600/30 bg-red-600/5 p-4 dark:border-red-400/30 dark:bg-red-400/5">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-600/10 dark:bg-red-400/10">
            <svg className="h-3.5 w-3.5 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-red-700 dark:text-red-400">
              {queryState.isCorsError ? "Request blocked by CORS" : "Request failed"}
            </p>
            {queryState.isCorsError ? (
              <div className="mt-1.5 space-y-1.5 text-xs text-red-700/80 dark:text-red-400/80">
                <p>
                  This API doesn't include <code className="rounded bg-red-600/10 px-1 py-0.5 font-mono text-[11px] dark:bg-red-400/10">Access-Control-Allow-Origin</code> headers, so browsers block the response for security.
                </p>
                <p>
                  This is a browser restriction: not a TanStack issue. APIs that require auth keys or are server-to-server typically won't work from a browser.
                </p>
              </div>
            ) : (
              <p className="mt-1 text-xs text-red-700/80 dark:text-red-400/80">
                {queryState.errorMessage}
              </p>
            )}
            <div className="mt-3 flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={onRefetch}>Retry</Button>
              <Button variant="secondary" size="sm" onClick={onClearCache}>Clear Cache</Button>
            </div>
          </div>
        </div>
        <code className="block truncate font-mono text-[11px] text-red-600/60 dark:text-red-400/50">
          {url}
        </code>
      </div>
    );
  }

  return (
    <div className="space-y-2 rounded-none border border-border bg-card p-3">
      {/* Row 1: URL + status pills */}
      <div className="flex flex-wrap items-center gap-2">
        <code className="font-mono-data mr-auto max-w-[50%] truncate text-xs text-primary">
          {url}
        </code>
        <Pill active={queryState.isLoading} color="blue">Loading</Pill>
        <Pill active={queryState.isFetching} color="blue">Fetching</Pill>
        <Pill active={queryState.isSuccess && !isStale} color="green">Fresh</Pill>
        <Pill active={queryState.isSuccess && isStale} color="yellow">Stale</Pill>
        {queryState.fetchTimeMs != null && (
          <span className="font-mono-data text-xs tabular-nums text-muted-foreground">
            {queryState.fetchTimeMs}ms
          </span>
        )}
        <span className="font-mono-data text-xs tabular-nums text-muted-foreground">
          {elapsed}
        </span>
      </div>

      {/* Row 2: stale time + actions */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Stale time:</span>
        {staleOpts.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => onStaleTimeChange(o.value)}
            className={`rounded-none border px-1.5 py-0.5 text-xs transition-colors ${
              staleTime === o.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            {o.label}
          </button>
        ))}
        <span className="mx-1 hidden h-4 w-px bg-border sm:block" />
        <Button variant="secondary" size="sm" onClick={onRefetch}>Refetch</Button>
        <Button variant="secondary" size="sm" onClick={onInvalidate}>Invalidate</Button>
        <Button variant="destructive" size="sm" onClick={onClearCache}>Clear Cache</Button>
      </div>
    </div>
  );
}

function Pill({ active, color, children }: { active: boolean; color: string; children: React.ReactNode }) {
  if (!active) {
    return (
      <span className="inline-flex items-center gap-1 rounded-none border border-border px-1.5 py-0.5 text-xs text-muted-foreground/40">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-current opacity-30" />
        {children}
      </span>
    );
  }

  const map: Record<string, string> = {
    blue: "border-blue-600/30 bg-blue-600/10 text-blue-700 dark:border-blue-400/30 dark:bg-blue-400/10 dark:text-blue-400",
    green: "border-green-600/30 bg-green-600/10 text-green-700 dark:border-green-400/30 dark:bg-green-400/10 dark:text-green-400",
    yellow: "border-yellow-600/30 bg-yellow-600/10 text-yellow-700 dark:border-yellow-400/30 dark:bg-yellow-400/10 dark:text-yellow-400",
    red: "border-red-600/30 bg-red-600/10 text-red-700 dark:border-red-400/30 dark:bg-red-400/10 dark:text-red-400",
  };

  return (
    <span className={`inline-flex items-center gap-1 rounded-none border px-1.5 py-0.5 text-xs font-medium ${map[color]}`}>
      <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
      {children}
    </span>
  );
}
