// The default SaCMS Single Types this starter reads. Their fields are listed
// in sacms/schema.json. Every page still renders when one is missing: it
// shows the empty state, or the error state with the exact SaCMS message.

export const CONTENT = {
  singles: {
    homepage: "homepage",
    siteSettings: "site-settings",
  },
  collections: {
    /** Static pages (Tentang, Kebijakan Privasi…), served at /<slug>. */
    pages: "pages",
  },
} as const

const SLUG = /^[a-z0-9][a-z0-9_-]{0,63}$/

function slugEnv(name: string): string | null {
  const value = process.env[name]?.trim() ?? ""
  return SLUG.test(value) ? value : null
}

function pathEnv(name: string): string | null {
  const value = process.env[name]?.trim() ?? ""
  return value.startsWith("/") && !value.startsWith("//") ? value : null
}

/**
 * Optional modules, switched on by env. Read on the server only.
 * - SACMS_POSTS_TYPE: Content Type the "starter-latest-posts" block lists.
 * - SACMS_POSTS_PATH: detail path for a post, e.g. "/artikel" or "/artikel/{slug}".
 * - SACMS_NEWSLETTER_TYPE: Content Type that stores newsletter sign-ups.
 * - SACMS_DETAIL_TYPES: comma-separated Content Types that get public pages at
 *   /<type> (list) and /<type>/<slug> (detail), e.g. "articles,produk".
 */
export function modules() {
  return {
    detailTypes: (process.env.SACMS_DETAIL_TYPES ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter((t) => SLUG.test(t)),
    postsType: slugEnv("SACMS_POSTS_TYPE"),
    postsPath: pathEnv("SACMS_POSTS_PATH"),
    newsletterType: slugEnv("SACMS_NEWSLETTER_TYPE"),
  }
}

/**
 * site-settings → enable_auth: the switch for member login and the dashboard.
 * Only a real `true` turns it on; unset or unreadable settings keep it off.
 */
export function authEnabled(settings: Record<string, unknown>): boolean {
  return settings.enable_auth === true
}
