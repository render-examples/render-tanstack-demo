// Short display name from a URL (last path segment or host).

export function getLabel(url: string): string {
  try {
    return new URL(url).pathname.split("/").filter(Boolean).pop() ?? new URL(url).hostname;
  } catch {
    return url.slice(0, 30);
  }
}
