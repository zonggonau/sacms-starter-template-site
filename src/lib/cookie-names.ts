// Cookie names shared by server and client components. Kept out of any
// "use client" file: a server component that imports a constant from one
// gets a client reference instead of the string.
export const CONSENT_COOKIE = "cookie_consent"
export type Consent = "accepted" | "rejected"
/** Window event that opens the cookie settings panel (footer button). */
export const COOKIE_PREFERENCES_EVENT = "cookie-preferences:open"
export const ANNOUNCEMENT_COOKIE = "announcement_dismissed"
/** Set by components/ui/sidebar.tsx: "true" when the dashboard sidebar is open. */
export const SIDEBAR_COOKIE = "sidebar_state"
