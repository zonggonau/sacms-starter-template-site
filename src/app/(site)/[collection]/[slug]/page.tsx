import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getEntry } from "@/lib/sacms/entries"
import { getSiteSettings, mediaUrl } from "@/lib/sacms/content"
import { themeCss } from "@/lib/theme/settings"
import { ErrorState } from "@/components/sacms/state"
import { EntryView, entryCover, entrySummary, entryTitle } from "@/components/sacms/entry-view"
import { obj, str } from "@/components/sacms/blocks/shared"
import { plainText } from "@/lib/sanitize"

// /<type>/<slug>: one entry of a Content Type listed in SACMS_DETAIL_TYPES,
// found by its `slug` field (or id). Missing entry → real 404 (no loading.tsx
// streaming here, so the status code stays 404).

type Props = { params: Promise<{ collection: string; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { collection, slug } = await params
  const result = await getEntry(collection, slug)
  if (result.status !== "ok") return {}
  const e = result.entry
  // SEO from an `seo` field: the seo type ({ meta_title, … }) or the
  // seo-settings Component ({ metadata: { … }, canonical_url, … }).
  const seo = obj(e.seo)
  const meta = Object.keys(obj(seo.metadata)).length ? obj(seo.metadata) : seo
  const title = str(meta.meta_title) || entryTitle(e)
  const description = plainText(meta.meta_description) || entrySummary(e) || undefined
  const image = mediaUrl(meta.og_image) ?? entryCover(e)?.url
  return {
    title,
    description,
    alternates: { canonical: str(seo.canonical_url) || `/${collection}/${slug}` },
    robots: meta.no_index === true ? { index: false } : undefined,
    openGraph: {
      type: "article",
      title: str(seo.social_title) || title,
      description: plainText(seo.social_description) || description,
      images: image ? [{ url: image }] : [{ url: "/og", width: 1200, height: 630 }],
    },
  }
}

export default async function EntryPage({ params }: Props) {
  const { collection, slug } = await params
  const [result, settings] = await Promise.all([getEntry(collection, slug), getSiteSettings()])
  if (result.status === "error") return <ErrorState message={result.message} />
  if (result.status === "empty") notFound()
  const look = settings.status === "ok" ? themeCss(settings.data).button : undefined
  return <EntryView entry={result.entry} type={collection} typeName={result.typeName} look={look} />
}
