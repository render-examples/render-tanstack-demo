export function publicApiQueryKey(url: string) {
  return ["api", url] as const;
}
