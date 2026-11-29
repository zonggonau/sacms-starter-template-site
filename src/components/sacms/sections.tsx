import { cn } from "@/lib/utils"
import { Item, ItemContent, ItemDescription } from "@/components/ui/item"
import { BlockBoundary } from "./block-boundary"
import { EXTRA_BLOCKS } from "./blocks/extra"
import { ImageItem, NO_LOOK, list, obj, str, type BlockProps, type ButtonLook } from "./blocks/shared"
import * as C from "./blocks/content"
import * as O from "./blocks/organization"
import * as L from "./blocks/collections"
import { CmsText, hasText } from "@/components/sacms/cms-text"

export type { ButtonLook } from "./blocks/shared"

// Renders the "page-sections" Component used by the homepage Single Type: an
// `intro` plus a `sections` repeater. Each repeater item names its type in
// `__component`. Every block is built from shadcn components and theme
// tokens, so site-settings → theme restyles all of them.
//
// To support another Component: write its renderer in blocks/, add it here,
// and add its slug to page-sections.sections.allowedComponents (workspace and
// sacms/schema.json).

/** The 17 blocks the default model's page-sections allows. */
const BASE_BLOCKS: Record<string, (props: BlockProps) => React.ReactNode | Promise<React.ReactNode>> = {
  "hero-section": C.HeroSection,
  "richtext-section": C.RichtextSection,
  "text-media-section": C.TextMediaSection,
  "cta-banner": C.CtaBanner,
  "feature-grid": C.FeatureGrid,
  "stats-section": C.StatsSection,
  "gallery-section": C.GallerySection,
  "content-card-grid": C.ContentCardGrid,
  "logo-cloud": C.LogoCloud,
  "steps-section": C.StepsSection,
  "downloads-section": C.DownloadsSection,
  "faq-section": C.FaqSection,
  "services-section": O.ServicesSection,
  "testimonials-section": O.TestimonialsSection,
  "pricing-section": O.PricingSection,
  "contact-section": O.ContactSection,
  "starter-latest-posts": L.LatestPosts,
}

/** Base blocks plus the optional module (blocks/extra.ts). */
export const BLOCKS: Record<string, (props: BlockProps) => React.ReactNode | Promise<React.ReactNode>> = {
  ...BASE_BLOCKS,
  ...EXTRA_BLOCKS,
}

// "section-settings": surface, width and spacing. Radius comes from the
// theme (rounded-xl = --radius + 4px), colors from the theme tokens.
const SURFACE: Record<string, string> = {
  muted: "rounded-xl bg-muted p-6 md:p-10",
  card: "rounded-xl border bg-card p-6 text-card-foreground md:p-10",
  accent: "rounded-xl bg-accent p-6 text-accent-foreground md:p-10",
}
const WIDTH: Record<string, string> = { narrow: "mx-auto w-full max-w-3xl" }
const TOP: Record<string, string> = { none: "", sm: "pt-4", md: "pt-8", lg: "pt-16" }
const BOTTOM: Record<string, string> = { none: "", sm: "pb-4", md: "pb-8", lg: "pb-16" }

function Shell({ settings, children }: { settings: Record<string, unknown>; children: React.ReactNode }) {
  const anchor = str(settings.anchor_id).replace(/[^a-zA-Z0-9_-]/g, "")
  const className = cn(
    SURFACE[str(settings.surface)],
    WIDTH[str(settings.width)],
    TOP[str(settings.spacing_top)],
    BOTTOM[str(settings.spacing_bottom)],
    anchor && "scroll-mt-20",
  )
  if (!className && !anchor) return <>{children}</>
  return <div id={anchor || undefined} className={className || undefined}>{children}</div>
}

/** The page intro ("page-intro" component): heading, description, image. */
export function PageIntro({ value }: { value: unknown }) {
  const intro = obj(value)
  if (!str(intro.heading) && !hasText(intro.description)) return null
  return (
    <section className="cms-block flex flex-col gap-4">
      {str(intro.heading) && <h1 className="text-4xl font-bold tracking-tight text-balance">{str(intro.heading)}</h1>}
      {hasText(intro.description) && <p className="text-lg text-muted-foreground"><CmsText value={intro.description} /></p>}
      <ImageItem value={intro.image} className="aspect-[21/9]" />
    </section>
  )
}

export function Sections({ value, look = NO_LOOK, query = {} }: { value: unknown; look?: ButtonLook; query?: Record<string, string> }) {
  return (
    <>
      {list(value).map((item, i) => {
        const type = str(item.__component)
        const settings = obj(item.settings)
        if (settings.enabled === false) return null
        const Render = BLOCKS[type]
        if (Render) {
          return (
            <Shell key={i} settings={settings}>
              {/* One broken block must not take the page down with it. */}
              <BlockBoundary type={type}>
                <Render data={item} look={look} id={`b${i}`} query={query} />
              </BlockBoundary>
            </Shell>
          )
        }
        // Unknown type: visible while developing, silent for visitors.
        if (process.env.NODE_ENV !== "production") {
          return (
            <Item key={i} variant="outline" className="border-dashed text-muted-foreground">
              <ItemContent>
                <ItemDescription>
                  Bagian <code>{type || "(tanpa __component)"}</code> belum punya perender di components/sacms/sections.tsx.
                </ItemDescription>
              </ItemContent>
            </Item>
          )
        }
        return null
      })}
    </>
  )
}

export function PageSections({ value, look, query }: { value: unknown; look?: ButtonLook; query?: Record<string, string> }) {
  const data = obj(value)
  return (
    <div className="page-sections flex flex-col gap-16">
      <PageIntro value={data.intro} />
      <Sections value={data.sections} look={look} query={query} />
    </div>
  )
}
