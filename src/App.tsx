// Root layout: URL state, public API hook + event log, embed-aware chrome.

import { useCallback, useEffect, useState } from "react";
import { ApiInput } from "@/components/ApiInput";
import { AppFooter } from "@/components/AppFooter";
import { AppHeader } from "@/components/AppHeader";
import { PublicApiResults } from "@/components/PublicApiResults";
import { useApiEventLog } from "@/hooks/useApiEventLog";
import { usePublicApiResponse } from "@/hooks/usePublicApiResponse";
import { getLabel } from "@/lib/api-label";
import { readUrlState, writeUrlState } from "@/lib/url-state";

export default function App() {
  const initial = readUrlState();
  const [activeUrl, setActiveUrl] = useState(initial.url);
  const [staleTime, setStaleTime] = useState(initial.staleTime);
  const [view, setView] = useState<"table" | "json">(initial.view);
  const embed = initial.embed;

  const {
    fetchUrl,
    refetchUrl,
    invalidateUrl,
    clearAllCache,
    queryState,
    activeResponse,
    activeError,
  } = usePublicApiResponse(staleTime, initial.url, activeUrl);

  const { logEntries, clearLog, addLog } = useApiEventLog(activeUrl, {
    isPending: queryState.isFetching,
    isError: queryState.isError,
    error: activeError,
    response: activeResponse,
    dataUpdatedAt: queryState.dataUpdatedAt,
    staleTime,
  });

  useEffect(() => {
    writeUrlState({ url: activeUrl, staleTime, view });
  }, [activeUrl, staleTime, view]);

  const handleSubmit = useCallback(
    (url: string) => {
      setActiveUrl(url);
      fetchUrl(url);
    },
    [fetchUrl],
  );

  const handleInvalidate = useCallback(() => {
    addLog(`Invalidated "${getLabel(activeUrl)}"`, "invalidate");
    invalidateUrl(activeUrl);
  }, [addLog, activeUrl, invalidateUrl]);

  const handleClearCache = useCallback(() => {
    addLog("Cleared all cache", "invalidate");
    clearAllCache();
  }, [addLog, clearAllCache]);

  const handleStaleChange = useCallback((ms: number) => setStaleTime(ms), []);

  const cacheHit =
    queryState.isSuccess
    && !queryState.isFetching
    && !queryState.isLoading
    && queryState.dataUpdatedAt > 0;
  const cacheAgeSeconds = cacheHit
    ? Math.floor((Date.now() - queryState.dataUpdatedAt) / 1000)
    : 0;
  const showCacheBanner = cacheHit && cacheAgeSeconds > 1;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {!embed && <AppHeader />}

      <main className="flex-1 px-4 py-8">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-stretch gap-8">
          <div className="mx-auto w-full max-w-lg">
            <ApiInput onSubmit={handleSubmit} currentUrl={activeUrl} />
          </div>

          {activeUrl && (
            <PublicApiResults
              activeUrl={activeUrl}
              queryState={queryState}
              staleTime={staleTime}
              showCacheBanner={showCacheBanner}
              cacheAgeSeconds={cacheAgeSeconds}
              logEntries={logEntries}
              onClearLog={clearLog}
              view={view}
              onViewChange={setView}
              responseData={activeResponse?.data}
              onStaleTimeChange={handleStaleChange}
              onRefetch={() => refetchUrl(activeUrl)}
              onInvalidate={handleInvalidate}
              onClearCache={handleClearCache}
            />
          )}

          {!activeUrl && (
            <p className="text-center text-sm text-muted-foreground">
              Pick a preset or enter any public API URL to get started.
            </p>
          )}
        </div>
      </main>

      {!embed && <AppFooter />}
    </div>
  );
}
