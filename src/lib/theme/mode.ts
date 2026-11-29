import "server-only"
import { cookies } from "next/headers"
import { colorMode, parseColorMode, THEME_COOKIE, type ColorMode } from "@/lib/theme/brand"

/** The visitor's own choice (cookie set by ThemeToggle) wins over the site
 * default from site-settings. Server only: brand.ts stays importable by the
 * client ThemeToggle. */
export async function themeMode(settings: Record<string, unknown>): Promise<ColorMode> {
  const chosen = parseColorMode((await cookies()).get(THEME_COOKIE)?.value)
  return chosen ?? colorMode(settings)
}
