// Cached payload: fetch result plus client timestamp for stale logic.

import type { FetchApiResult } from "./fetch-api";

export type PublicApiPayload = FetchApiResult & { updatedAt: number };
