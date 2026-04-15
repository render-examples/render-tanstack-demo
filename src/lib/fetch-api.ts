// JSON GET helper: returns parsed body and round-trip time in ms.

export type FetchApiResult = {
  data: unknown;
  elapsed: number;
};

export async function fetchApi(url: string): Promise<FetchApiResult> {
  const start = Date.now();
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  const elapsed = Date.now() - start;
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  const data = await res.json();
  return { data, elapsed };
}
