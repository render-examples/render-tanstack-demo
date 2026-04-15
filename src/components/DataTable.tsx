// TanStack Table: auto columns, sort, filter, pagination.

import { useMemo, useState } from "react";
import { Button, Card, CardContent } from "render-dds";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";

export function extractArray(raw: unknown): Record<string, unknown>[] {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    for (const key of ["results", "data", "items", "records", "entries", "users", "posts", "products"]) {
      if (Array.isArray(obj[key])) return obj[key] as Record<string, unknown>[];
    }
    for (const val of Object.values(obj)) {
      if (Array.isArray(val) && val.length > 0 && typeof val[0] === "object") {
        return val as Record<string, unknown>[];
      }
    }
  }
  return [];
}

function flattenRow(row: Record<string, unknown>): Record<string, unknown> {
  const flat: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(row)) {
    if (val && typeof val === "object" && !Array.isArray(val)) {
      for (const [sk, sv] of Object.entries(val as Record<string, unknown>)) {
        flat[`${key}.${sk}`] = sv && typeof sv === "object" ? JSON.stringify(sv) : sv;
      }
    } else if (Array.isArray(val)) {
      flat[key] = val.map((v) => (typeof v === "object" ? JSON.stringify(v) : v)).join(", ");
    } else {
      flat[key] = val;
    }
  }
  return flat;
}

function buildColumns(rows: Record<string, unknown>[]): ColumnDef<Record<string, unknown>>[] {
  if (!rows.length) return [];
  const counts = new Map<string, number>();
  const sample = rows.slice(0, 20);
  for (const r of sample) for (const k of Object.keys(r)) counts.set(k, (counts.get(k) ?? 0) + 1);
  const thresh = sample.length * 0.5;
  const keys = [...counts.entries()].filter(([, c]) => c >= thresh).map(([k]) => k).slice(0, 12);
  return keys.map((key) => ({
    accessorKey: key,
    header: key,
    cell: ({ getValue }: { getValue: () => unknown }) => {
      const v = getValue();
      if (v == null) return "-";
      const s = String(v);
      return s.length > 80 ? s.slice(0, 77) + "…" : s;
    },
  }));
}

export function DataTable({ data }: { data: unknown }) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

  const rows = useMemo(() => extractArray(data).map(flattenRow), [data]);
  const columns = useMemo(() => buildColumns(rows), [rows]);

  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting, globalFilter, columnVisibility },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  });

  if (!rows.length) {
    return (
      <div className="rounded-none border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        No tabular data found. Try the JSON view.
      </div>
    );
  }

  return (
    <Card className="card-tight overflow-hidden">
      <CardContent className="space-y-3 p-4">
        {/* Section label */}
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            <code className="mr-1 rounded-none bg-muted px-1 py-0.5 font-mono-data text-xs text-primary">useReactTable</code>
            Data Table
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Columns auto-detected. Click headers to sort, search to filter, toggle columns.
          </p>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="Search…"
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="rounded-none border border-input bg-input-background px-2 py-1 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring sm:max-w-xs"
          />
          <span className="text-xs text-muted-foreground">Columns:</span>
          {table.getAllLeafColumns().map((col) => (
            <label key={col.id} className="flex cursor-pointer items-center gap-1 text-xs text-muted-foreground">
              <input type="checkbox" checked={col.getIsVisible()} onChange={col.getToggleVisibilityHandler()} className="accent-primary" />
              {col.id}
            </label>
          ))}
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-none border border-border">
          <table className="w-full border-collapse">
            <thead>
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id} className="border-b border-border bg-muted/50">
                  {hg.headers.map((h) => (
                    <th
                      key={h.id}
                      onClick={h.column.getToggleSortingHandler()}
                      className="cursor-pointer select-none whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {flexRender(h.column.columnDef.header, h.getContext())}
                      {{ asc: " ↑", desc: " ↓" }[h.column.getIsSorted() as string] ?? ""}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="border-b border-border/50 transition-colors hover:bg-muted/30">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="max-w-[300px] truncate px-3 py-2 text-sm">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">
            {table.getFilteredRowModel().rows.length} of {rows.length} rows
            {globalFilter && " (filtered)"}
          </span>
          <div className="flex items-center gap-1">
            <Button variant="secondary" size="sm" onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}>««</Button>
            <Button variant="secondary" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>‹</Button>
            <span className="px-2 font-mono-data text-xs tabular-nums text-muted-foreground">
              {table.getState().pagination.pageIndex + 1}/{table.getPageCount()}
            </span>
            <Button variant="secondary" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>›</Button>
            <Button variant="secondary" size="sm" onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()}>»»</Button>
            <select
              value={table.getState().pagination.pageSize}
              onChange={(e) => table.setPageSize(Number(e.target.value))}
              className="rounded-none border border-border bg-card px-2 py-1 text-xs text-muted-foreground"
            >
              {[5, 10, 20, 50].map((s) => <option key={s} value={s}>{s}/page</option>)}
            </select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
