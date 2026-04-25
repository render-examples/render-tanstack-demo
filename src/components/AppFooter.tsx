// Footer: stack line only (GitHub / Render CTAs live in the header).

export function AppFooter() {
  return (
    <footer className="border-t border-border py-6">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-4">
        <p className="text-center text-xs text-muted-foreground">
          Built with TanStack Query · TanStack Table
        </p>
      </div>
    </footer>
  );
}
