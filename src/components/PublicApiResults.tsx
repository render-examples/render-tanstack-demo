// Results column: controls, optional cache banner, log, view toggle, table or JSON.

import { ControlsBar } from "@/components/ControlsBar";
import { CacheBanner } from "@/components/CacheBanner";
import { DataTable } from "@/components/DataTable";
import { EventLog, type LogEntry } from "@/components/EventLog";
import { JsonPreview } from "@/components/JsonPreview";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import type { PublicApiQueryState } from "@/hooks/usePublicApiResponse";

type PublicApiResultsProps = {
  activeUrl: string;
  queryState: PublicApiQueryState;
  staleTime: number;
  showCacheBanner: boolean;
  cacheAgeSeconds: number;
  logEntries: LogEntry[];
  onClearLog: () => void;
  view: "table" | "json";
  onViewChange: (view: "table" | "json") => void;
  responseData: unknown;
  onStaleTimeChange: (ms: number) => void;
  onRefetch: () => void;
  onInvalidate: () => void;
  onClearCache: () => void;
};

export function PublicApiResults({
  activeUrl,
  queryState,
  staleTime,
  showCacheBanner,
  cacheAgeSeconds,
  logEntries,
  onClearLog,
  view,
  onViewChange,
  responseData,
  onStaleTimeChange,
  onRefetch,
  onInvalidate,
  onClearCache,
}: PublicApiResultsProps) {
  return (
    <div className="animate-slide-in space-y-4">
      <ControlsBar
        queryState={queryState}
        staleTime={staleTime}
        url={activeUrl}
        onStaleTimeChange={onStaleTimeChange}
        onRefetch={onRefetch}
        onInvalidate={onInvalidate}
        onClearCache={onClearCache}
      />

      {showCacheBanner && <CacheBanner cacheAgeSeconds={cacheAgeSeconds} />}

      <EventLog entries={logEntries} onClear={onClearLog} />

      {queryState.isSuccess && responseData !== undefined && (
        <>
          <div className="flex items-center gap-1">
            {(["table", "json"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => onViewChange(v)}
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
          {view === "table" ? <DataTable data={responseData} /> : <JsonPreview data={responseData} />}
        </>
      )}

      {queryState.isLoading && <LoadingSpinner />}
    </div>
  );
}
