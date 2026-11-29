import type { Route } from "next"

// typedRoutes checks every <Link href> and redirect() against the app's real
// routes. Hrefs that are only known at runtime (CMS links, list query
// strings, the validated ?next= path) go through here once. Only pass values
// that were already checked by safeHref() or safeNextPath().
export function toRoute(href: string): Route {
  return href as Route
}
