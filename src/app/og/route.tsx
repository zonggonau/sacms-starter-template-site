import { ImageResponse } from "next/og"
import { connection } from "next/server"
import { getSiteSettings } from "@/lib/sacms/content"
import { resolveSiteUrl, siteIdentity } from "@/lib/sacms/site"
import { brandColors } from "@/lib/theme/brand"

// GET /og: the site's default social preview image (1200×630), drawn from
// site-settings with next/og ImageResponse: brand name, tagline and the brand
// colors. layout.tsx points openGraph.images here; a page with its own
// og_image (homepage → seo) overrides it.
//
// A route handler instead of the opengraph-image file convention on purpose:
// file-based metadata always wins over generateMetadata, which would hide the
// editor's own og_image.

export async function GET() {
  await connection()
  const result = await getSiteSettings()
  const settings = result.status === "ok" ? result.data : {}
  const { name: brand, tagline } = siteIdentity(settings)
  const c = brandColors(settings)
  const primary = c.primary ?? "#171717"
  const onPrimary = c.primaryForeground ?? "#ffffff"

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: c.background ?? "#ffffff",
          color: c.foreground ?? "#0a0a0a",
        }}
      >
        <div style={{ display: "flex", width: 120, height: 12, borderRadius: 6, background: primary }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", fontSize: 88, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>{brand}</div>
          {tagline ? <div style={{ display: "flex", fontSize: 40, opacity: 0.75 }}>{tagline}</div> : null}
        </div>
        <div style={{ display: "flex", alignSelf: "flex-start", padding: "12px 28px", borderRadius: 999, background: primary, color: onPrimary, fontSize: 28 }}>
          {brand ? new URL(resolveSiteUrl(settings)).host : " "}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      // Short shared cache: editors see a new brand within minutes.
      headers: { "cache-control": "public, max-age=300, s-maxage=300" },
    },
  )
}
