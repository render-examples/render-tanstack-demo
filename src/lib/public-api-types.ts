import type { FetchApiResult } from "./fetch-api";

export type PublicApiPayload = FetchApiResult & { updatedAt: number };
