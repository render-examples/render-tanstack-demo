// Syntax-highlighted JSON view with expand/collapse.

import { useState } from "react";
import { Card, CardContent } from "render-dds";

export function JsonPreview({ data }: { data: unknown }) {
  const [collapsed, setCollapsed] = useState(true);
  const json = JSON.stringify(data, null, 2);
  const lines = json.split("\n");
  const preview = collapsed ? lines.slice(0, 30).join("\n") : json;
  const truncated = collapsed && lines.length > 30;

  return (
    <Card className="card-tight overflow-hidden">
      <CardContent className="p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-2">
          <span className="text-xs font-medium text-muted-foreground">
            JSON Response · {lines.length} lines
          </span>
          {lines.length > 30 && (
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              className="text-xs text-primary hover:underline"
            >
              {collapsed ? "Expand" : "Collapse"}
            </button>
          )}
        </div>
        <pre className="overflow-x-auto p-4 font-mono-data text-xs leading-relaxed text-foreground/80">
          {preview}
          {truncated && (
            <span className="text-muted-foreground">{"\n"}… {lines.length - 30} more lines</span>
          )}
        </pre>
      </CardContent>
    </Card>
  );
}
