import "server-only"

// Optional module: cache SaCMS reads in the Next.js Data Cache.
//
// Off by default. The base reads every page straight from SaCMS (no-store), so
// an edit in the dashboard shows on the next request. Turn this on with
// SACMS_CACHE=1 for a faster, lighter site, and point a SaCMS webhook at
// /api/revalidate (secret: SACMS_WEBHOOK_SECRET) so an edit still shows at
// once. SACMS_CACHE_SECONDS is the safety net when a webhook is missed.
//
// Why the Data Cache and not "use cache": "use cache" needs cacheComponents,
// a build-time switch for the whole app. A fetch tag can be turned on per
// request by an env var, which is what an opt-in module needs.

export const SACMS_TAG = "sacms"

export function cacheEnabled(): boolean {
  return process.env.SACMS_CACHE?.trim() === "1"
}

function seconds(): number {
  const n = Number(process.env.SACMS_CACHE_SECONDS)
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : 300
}

/** The fetch options the SDK passes through (its RequestExtras type is not
 * exported, so the shape is written out here). */
export interface ReadOptions {
  cache?: RequestCache
  next?: { tags?: string[]; revalidate?: number | false }
}

/** fetch options for every public SaCMS read. */
export function readOptions(): ReadOptions {
  if (!cacheEnabled()) return { cache: "no-store" }
  return { next: { tags: [SACMS_TAG], revalidate: seconds() } }
}

export function webhookSecret(): string | undefined {
  return process.env.SACMS_WEBHOOK_SECRET?.trim() || undefined
}
