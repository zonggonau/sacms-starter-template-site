import type { BlockProps } from "./shared"
import * as C from "./content"
import * as D from "./detail"
import * as F from "./forms"
import * as L from "./collections"
import * as O from "./organization"
import * as A from "@/components/agency/blocks"

// Additional renderers in the default page-sections registry.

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
  "article-grid": A.ArticleGrid,
  "product-grid": L.ProductGrid,
  "directory-section": A.DirectorySection,
  "document-library": L.DocumentLibrary,
  "cafe-menu-section": L.CafeMenuSection,
  "form-section": F.FormSection,
  "newsletter-section": F.NewsletterSection,
  "search-box": D.SearchBox,
  // Agency template: overrides these starter blocks (BASE_BLOCKS) with
  // components/agency/blocks.tsx.
  "hero-section": A.HeroSection,
  "stats-section": A.StatsSection,
  "cta-banner": A.CtaBanner,
}
