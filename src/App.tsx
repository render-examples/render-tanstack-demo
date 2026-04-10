import { useState, useCallback, useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link as DdsLink } from "render-dds";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ApiInput } from "@/components/ApiInput";
import { ControlsBar } from "@/components/ControlsBar";
import { DataTable } from "@/components/DataTable";
import { JsonPreview } from "@/components/JsonPreview";
import { EventLog, createLogEntry, type LogEntry } from "@/components/EventLog";
import { readUrlState, writeUrlState } from "@/lib/url-state";
import { getBlueprintDeployUrl, renderSignupUrlWithUtms } from "@/lib/blueprint-deploy";

async function fetchApi(url: string) {
  const start = Date.now();
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  const elapsed = Date.now() - start;
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  const data = await res.json();
  return { data, elapsed };
}

function getLabel(url: string): string {
  try {
    return new URL(url).pathname.split("/").filter(Boolean).pop() ?? new URL(url).hostname;
  } catch {
    return url.slice(0, 30);
  }
}

export default function App() {
  const initial = readUrlState();
  const [activeUrl, setActiveUrl] = useState(initial.url);
  const [staleTime, setStaleTime] = useState(initial.staleTime);
  const [view, setView] = useState<"table" | "json">(initial.view);
  const [logEntries, setLogEntries] = useState<LogEntry[]>([]);
  const embed = initial.embed;
  const queryClient = useQueryClient();

  const addLog = useCallback((msg: string, type: LogEntry["type"]) => {
    setLogEntries((p) => [...p, createLogEntry(msg, type)]);
  }, []);

  const { data: response, isLoading, isFetching, isError, error, isSuccess, dataUpdatedAt, refetch } = useQuery({
    queryKey: ["api", activeUrl],
    queryFn: () => fetchApi(activeUrl),
    enabled: !!activeUrl,
    staleTime,
  });

  // Sync state to URL
  useEffect(() => { writeUrlState({ url: activeUrl, staleTime, view }); }, [activeUrl, staleTime, view]);

  // Event log tracking
  const prev = useRef({ url: "", isFetching: false, isError: false, dataUpdatedAt: 0 });

  useEffect(() => {
    const p = prev.current;
    const label = getLabel(activeUrl);

    if (activeUrl && activeUrl !== p.url) {
      const cached = queryClient.getQueryData(["api", activeUrl]);
      if (cached) addLog(`Cache hit for "${label}" — serving from memory`, "cache");
      else addLog(`Cache miss for "${label}". Fetching…`, "fetch");
      p.url = activeUrl;
    }

    if (isFetching && !p.isFetching && activeUrl === p.url) {
      addLog(`Refetching "${label}"…`, "fetch");
    }

    if (dataUpdatedAt && dataUpdatedAt !== p.dataUpdatedAt && response?.elapsed != null) {
      addLog(`Responded in ${response.elapsed}ms. Cached as ["api", "${label}"]`, "cache");
    }

    if (isError && !p.isError) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      const isCors = msg === "Failed to fetch" || msg.includes("NetworkError");
      if (isCors) {
        addLog(`CORS error for "${label}" — this API blocks browser requests. Try a preset.`, "error");
      } else {
        addLog(`Error: ${msg}`, "error");
      }
    }

    p.isFetching = isFetching;
    p.isError = isError;
    p.dataUpdatedAt = dataUpdatedAt;
  }, [activeUrl, isFetching, isError, dataUpdatedAt, response, error, queryClient, addLog]);

  // Stale timer for log
  const staleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (staleTimer.current) clearTimeout(staleTimer.current);
    if (!dataUpdatedAt || !activeUrl) return;
    const remaining = staleTime - (Date.now() - dataUpdatedAt);
    if (remaining <= 0) return;
    staleTimer.current = setTimeout(() => {
      addLog(`Data marked stale (${staleTime / 1000}s exceeded)`, "stale");
    }, remaining);
    return () => { if (staleTimer.current) clearTimeout(staleTimer.current); };
  }, [dataUpdatedAt, staleTime, activeUrl, addLog]);

  // Cache banner
  const cacheHit = isSuccess && !isFetching && !isLoading && dataUpdatedAt > 0;
  const cacheAge = cacheHit ? Math.floor((Date.now() - dataUpdatedAt) / 1000) : 0;
  const showCacheBanner = cacheHit && cacheAge > 1;

  const handleSubmit = useCallback((url: string) => setActiveUrl(url), []);
  const handleInvalidate = useCallback(() => {
    addLog(`Invalidated "${getLabel(activeUrl)}"`, "invalidate");
    queryClient.invalidateQueries({ queryKey: ["api", activeUrl] });
  }, [queryClient, activeUrl, addLog]);
  const handleClearCache = useCallback(() => {
    addLog("Cleared all cache", "invalidate");
    queryClient.clear();
  }, [queryClient, addLog]);
  const handleStaleChange = useCallback((ms: number) => setStaleTime(ms), []);

  const isCorsError = error instanceof Error
    && (error.message === "Failed to fetch" || error.message.includes("NetworkError"));
  const errorMsg = error instanceof Error ? error.message : undefined;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Header */}
      {!embed && (
        <header className="flex items-center justify-end border-b border-border px-4 py-2">
          <ThemeToggle />
        </header>
      )}

      <main className="flex-1 px-4 py-8">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-stretch gap-8">
          {/* Input card */}
          <div className="mx-auto w-full max-w-lg">
            <ApiInput onSubmit={handleSubmit} currentUrl={activeUrl} />
          </div>

          {/* Results area */}
          {activeUrl && (
            <div className="animate-slide-in space-y-4">
              <ControlsBar
                queryState={{
                  isLoading,
                  isFetching,
                  isError,
                  isSuccess,
                  dataUpdatedAt,
                  errorMessage: errorMsg,
                  isCorsError,
                  fetchTimeMs: response?.elapsed,
                }}
                staleTime={staleTime}
                url={activeUrl}
                onStaleTimeChange={handleStaleChange}
                onRefetch={() => refetch()}
                onInvalidate={handleInvalidate}
                onClearCache={handleClearCache}
              />

              {/* Cache banner */}
              {showCacheBanner && (
                <div className="flex items-center gap-2 rounded-none border border-green-600/30 bg-green-600/10 px-3 py-2 text-sm text-green-700 dark:border-green-400/30 dark:bg-green-400/10 dark:text-green-400">
                  <span className="inline-block h-2 w-2 rounded-full bg-current" />
                  <span className="font-medium">From cache</span>
                  <span className="opacity-70">— no network request · cached {cacheAge}s ago</span>
                </div>
              )}

              {/* Event log (collapsed) */}
              <EventLog entries={logEntries} onClear={() => setLogEntries([])} />

              {/* View toggle + data */}
              {isSuccess && response && (
                <>
                  <div className="flex items-center gap-1">
                    {(["table", "json"] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setView(v)}
                        className={`rounded-none border px-3 py-1 text-xs capitalize transition-colors ${
                          view === v
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                  {view === "table" ? <DataTable data={response.data} /> : <JsonPreview data={response.data} />}
                </>
              )}

              {isLoading && (
                <div className="flex items-center justify-center gap-3 rounded-none border border-dashed border-border p-12 text-muted-foreground">
                  <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Fetching…
                </div>
              )}
            </div>
          )}

          {!activeUrl && (
            <p className="text-center text-sm text-muted-foreground">
              Pick a preset or enter any public API URL to get started.
            </p>
          )}
        </div>
      </main>

      {/* Footer */}
      {!embed && (
        <footer className="border-t border-border py-6">
          <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-4">
            <a href={getBlueprintDeployUrl()} target="_blank" rel="noopener noreferrer">
              <img src="https://render.com/images/deploy-to-render-button.svg" alt="Deploy to Render" width={175} height={40} className="h-9 w-auto" />
            </a>
            <p className="text-center text-xs text-muted-foreground">
              Built with TanStack Query · TanStack Table ·{" "}
              <DdsLink href={renderSignupUrlWithUtms()} variant="default">Render</DdsLink>
            </p>
          </div>
        </footer>
      )}
    </div>
  );
}
