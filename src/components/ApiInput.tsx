// Card with URL field, Fetch, and preset shortcuts.

import { useState } from "react";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "render-dds";
import { presets } from "@/lib/presets";

export function ApiInput({
  onSubmit,
  currentUrl,
}: {
  onSubmit: (url: string) => void;
  currentUrl: string;
}) {
  const [url, setUrl] = useState(currentUrl);

  function handleSubmit() {
    const trimmed = url.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
  }

  return (
    <Card variant="elevated" className="card-tight w-full shadow-lg">
      <CardHeader>
        <CardTitle className="text-center text-2xl">TanStack Playground</CardTitle>
        <CardDescription className="text-center text-sm">
          Paste any public API URL: see how{" "}
          <code className="rounded-none bg-muted px-1 py-0.5 font-mono-data text-xs text-primary">
            useMutation
          </code>{" "}
          runs the request, how TanStack Query caches by URL, and how{" "}
          <code className="rounded-none bg-muted px-1 py-0.5 font-mono-data text-xs text-primary">
            useReactTable
          </code>{" "}
          renders the data.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="https://api.example.com/data"
            className="flex-1 rounded-none border border-input bg-input-background px-3 py-2 font-mono-data text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
          <Button type="button" onClick={handleSubmit}>Fetch</Button>
        </div>

        <div className="flex flex-wrap justify-center gap-1.5">
          {presets.map((p) => (
            <button
              key={p.url}
              type="button"
              onClick={() => { setUrl(p.url); onSubmit(p.url); }}
              className={`rounded-none border px-2.5 py-1 text-xs transition-colors ${
                currentUrl === p.url
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
              title={p.description}
            >
              {p.label}
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
