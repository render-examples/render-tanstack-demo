// Banner when the latest response is served from the Query cache.

type CacheBannerProps = {
  cacheAgeSeconds: number;
};

export function CacheBanner({ cacheAgeSeconds }: CacheBannerProps) {
  return (
    <div className="flex items-center gap-2 rounded-none border border-green-600/30 bg-green-600/10 px-3 py-2 text-sm text-green-700 dark:border-green-400/30 dark:bg-green-400/10 dark:text-green-400">
      <span className="inline-block h-2 w-2 rounded-full bg-current" />
      <span className="font-medium">From cache</span>
      <span className="opacity-70">
        : no network request · cached {cacheAgeSeconds}s ago
      </span>
    </div>
  );
}
