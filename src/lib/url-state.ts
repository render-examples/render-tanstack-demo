// Read/write app state in the page query string for shareable URLs.

export type UrlState = {
  url: string;
  staleTime: number;
  view: "table" | "json";
  embed: boolean;
};

const defaults: UrlState = {
  url: "",
  staleTime: 30_000,
  view: "table",
  embed: false,
};

export function readUrlState(): UrlState {
  const params = new URLSearchParams(window.location.search);
  return {
    url: params.get("url") ?? defaults.url,
    staleTime: Number(params.get("staleTime")) || defaults.staleTime,
    view: params.get("view") === "json" ? "json" : defaults.view,
    embed: params.get("embed") === "true",
  };
}

export function writeUrlState(state: Partial<UrlState>) {
  const params = new URLSearchParams(window.location.search);

  if (state.url !== undefined) {
    if (state.url) params.set("url", state.url);
    else params.delete("url");
  }
  if (state.staleTime !== undefined && state.staleTime !== defaults.staleTime) {
    params.set("staleTime", String(state.staleTime));
  } else if (state.staleTime === defaults.staleTime) {
    params.delete("staleTime");
  }
  if (state.view !== undefined) {
    if (state.view !== defaults.view) params.set("view", state.view);
    else params.delete("view");
  }
  if (state.embed !== undefined) {
    if (state.embed) params.set("embed", "true");
    else params.delete("embed");
  }

  const qs = params.toString();
  const newUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  window.history.replaceState(null, "", newUrl);
}
