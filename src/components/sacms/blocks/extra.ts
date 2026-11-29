import type { BlockProps } from "./shared"
import * as C from "./content"
import * as D from "./detail"
import * as F from "./forms"
import * as L from "./collections"
import * as O from "./organization"

// Optional module: renderers for global SaCMS Components outside the default
// model (hero carousel, team, events, map, forms…). The default model's
// page-sections allows only the 17 blocks in sections.tsx → BASE_BLOCKS; a
// workspace that adds one of these Components to allowedComponents gets it
// rendered too.
//
// Not needed? Remove the EXTRA_BLOCKS import and spread in sections.tsx, then
// delete this file; the base blocks keep working on their own.

export const EXTRA_BLOCKS: Record<string, (props: BlockProps) => React.ReactNode | Promise<React.ReactNode>> = {
  "hero-carousel": C.HeroCarousel,
  "promotion-banner": C.PromotionBanner,
  "related-content": C.RelatedContent,
  "timeline-section": C.TimelineSection,
  "video-section": C.VideoSection,
  "quote-block": C.QuoteBlock,
  callout: C.Callout,
  "data-table": C.DataTable,
  "tabs-section": C.TabsSection,
  "section-divider": C.SectionDivider,
  "quick-links": C.QuickLinks,
  "table-of-contents": C.TableOfContents,
  "team-section": O.TeamSection,
  "portfolio-section": O.PortfolioSection,
  "reviews-section": O.ReviewsSection,
  "map-section": O.MapSection,
  "events-section": L.EventsSection,
  "article-grid": L.ArticleGrid,
  "product-grid": L.ProductGrid,
  "directory-section": L.DirectorySection,
  "document-library": L.DocumentLibrary,
  "cafe-menu-section": L.CafeMenuSection,
  "form-section": F.FormSection,
  "newsletter-section": F.NewsletterSection,
  "search-box": D.SearchBox,
}
