// Collapsible list of cache and fetch events with timestamps.

import { useEffect, useRef, useState } from "react";
import { Button } from "render-dds";

export type LogEntry = {
  time: string;
  message: string;
  type: "fetch" | "cache" | "stale" | "error" | "invalidate" | "info";
};

const typeColors: Record<LogEntry["type"], string> = {
  fetch: "text-blue-700 dark:text-blue-400",
  cache: "text-green-700 dark:text-green-400",
  stale: "text-yellow-700 dark:text-yellow-400",
  error: "text-red-700 dark:text-red-400",
  invalidate: "text-orange-700 dark:text-orange-400",
  info: "text-muted-foreground",
};

export function EventLog({ entries, onClear }: { entries: LogEntry[]; onClear: () => void }) {
  const [open, setOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [entries.length, open]);

  return (
    <div className="rounded-none border border-border bg-card">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-3 py-2 text-left"
      >
        <span className="text-xs font-medium text-muted-foreground">
          Event Log {entries.length > 0 && `(${entries.length})`}
        </span>
        <span className="text-xs text-muted-foreground">{open ? "▾ Hide" : "▸ Show"}</span>
      </button>
      {open && (
        <div className="border-t border-border">
          <div className="max-h-40 overflow-y-auto px-3 py-2">
            {entries.length === 0 ? (
              <p className="text-center text-xs text-muted-foreground">
                Events appear as the app fetches, caches, and serves data…
              </p>
            ) : (
              <ul className="space-y-0.5">
                {entries.map((e, i) => (
                  <li key={i} className="font-mono-data text-xs leading-relaxed">
                    <span className="text-muted-foreground/60">{e.time}</span>
                    {": "}
                    <span className={typeColors[e.type]}>{e.message}</span>
                  </li>
                ))}
              </ul>
            )}
            <div ref={bottomRef} />
          </div>
          <div className="border-t border-border px-3 py-1.5 text-right">
            <Button variant="ghost" size="sm" onClick={onClear}>Clear</Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function createLogEntry(message: string, type: LogEntry["type"]): LogEntry {
  return { time: new Date().toLocaleTimeString(), message, type };
}
