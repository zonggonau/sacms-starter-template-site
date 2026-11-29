import type { Metadata } from "next"
import { getHomepage, getSiteSettings, mediaUrl } from "@/lib/sacms/content"
import { themeCss } from "@/lib/theme/settings"
import { readSiteSettings, siteSeo } from "@/lib/sacms/site"
import { CONTENT } from "@/lib/config"
import { EmptyState, ErrorState } from "@/components/sacms/state"
import { PageSections } from "@/components/sacms/sections"
import { plainText } from "@/lib/sanitize"

const SLUG = CONTENT.singles.homepage

function obj(v: unknown): Record<string, unknown> {
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {}
}
const str = (v: unknown) => (typeof v === "string" && v ? v : undefined)

// SEO from the homepage's "seo" component (seo-settings): a `metadata` field
// of type seo ({ meta_title, meta_description, og_image, no_index }) plus
// social overrides. Only what the homepage sets is returned: everything else
// falls back to site-settings → seo in the root layout. Next replaces the
// whole openGraph object, so when the homepage sets any of it, the site's
// default image is carried over.
export async function generateMetadata(): Promise<Metadata> {
  const [result, settings] = await Promise.all([getHomepage(), readSiteSettings()])
  if (result.status !== "ok") return {}
  const seo = obj(result.data.seo)
  const meta = obj(seo.metadata)
  const title = plainText(meta.meta_title)
  const description = plainText(meta.meta_description)
  const image = mediaUrl(meta.og_image)
  const ogTitle = plainText(seo.social_title) || title
  const ogDescription = plainText(seo.social_description) || description
  const site = siteSeo(settings)
  const fallbackImage = site.image ? { url: site.image } : { url: "/og", width: 1200, height: 630 }
  return {
    ...(title ? { title: { absolute: title } } : {}),
    ...(description ? { description } : {}),
    alternates: { canonical: str(seo.canonical_url) || "/" },
    ...(meta.no_index === true ? { robots: { index: false } } : {}),
    ...(ogTitle || ogDescription || image
      ? {
          openGraph: {
            ...(ogTitle ? { title: ogTitle } : {}),
            ...(ogDescription ? { description: ogDescription } : {}),
            images: [image ? { url: image, alt: str(seo.social_image_alt) } : fallbackImage],
          },
        }
      : {}),
  }
}

/** Only plain string params, capped, for the list blocks' filters and pages. */
function plainQuery(raw: Record<string, string | string[] | undefined>): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === "string" && /^[\w-]{1,80}$/.test(k)) out[k] = v.slice(0, 200)
  }
  return out
}

export default async function HomePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  // getSiteSettings is cached per request, so this reuses the layout's read.
  const [result, settings] = await Promise.all([getHomepage(), getSiteSettings()])

  if (result.status === "error") return <ErrorState message={result.message} />
  if (result.status === "empty") {
    return (
      <EmptyState
        title="Halaman beranda belum diisi"
        description={`Isi Single Type "${SLUG}" (Konten Beranda) di dashboard SaCMS.`}
      />
    )
  }

  const look = settings.status === "ok" ? themeCss(settings.data).button : undefined
  return <PageSections value={result.data.page_sections} look={look} query={plainQuery(await searchParams)} />
}
