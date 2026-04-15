// React Query cache key for a public API URL.

export function publicApiQueryKey(url: string) {
  return ["api", url] as const;
}
