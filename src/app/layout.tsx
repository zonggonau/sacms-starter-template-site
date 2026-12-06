import type { Metadata, Viewport } from "next"
import { Inter, Plus_Jakarta_Sans } from "next/font/google"
import { cookies } from "next/headers"
import { TooltipProvider } from "@/components/ui/tooltip"
import { RichText } from "@/components/sacms/rich-text"
import { LinkItem, obj, str } from "@/components/sacms/blocks/shared"
import { CookieNotice } from "@/components/sacms/layout/cookie-notice"
import { CONSENT_COOKIE } from "@/lib/cookie-names"
import { readSiteSettings, resolveSiteUrl, siteIdentity, siteLabels, siteLocale, siteSeo, titleTemplate } from "@/lib/sacms/site"
import { brandCss } from "@/lib/theme/brand"
import { themeMode } from "@/lib/theme/mode"
import { themeCss, googleFontsHref } from "@/lib/theme/settings"
import "./globals.css"
import { plainText } from "@/lib/sanitize"

// next/font downloads the font at build time and serves it from this site:
// no request to Google from the visitor's browser, and no layout shift.
const fontBody = Inter({ subsets: ["latin"], display: "swap", variable: "--font-body" })
const fontHeading = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["600", "700", "800"], display: "swap", variable: "--font-heading" })

// The global layout, shared by every route: <html>, theme CSS, fonts,
// structured data, skip link and cookie notice. Header and footer live in
// (site)/layout.tsx; login and register use (auth)/layout.tsx without them.
// site-settings is read as it is: when empty or unreadable, nothing made up
// is shown and the shadcn tokens in globals.css stay in place.
const readSettings = readSiteSettings

// "id" → "id_ID", "en-US" → "en_US" for OpenGraph.
function ogLocale(locale: string): string {
  const [lang, region] = locale.split("-")
  return `${lang}_${(region ?? (lang === "id" ? "ID" : lang)).toUpperCase()}`
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await readSettings()
  const id = siteIdentity(settings)
  // site-settings → seo (seo-settings) is the site's default; pages override it.
  const seo = siteSeo(settings)
  const defaultTitle = seo.title || (id.name ? (id.tagline ? `${id.name} — ${id.tagline}` : id.name) : "")
  const description = seo.description || id.tagline || undefined
  const template = titleTemplate(settings, id.name)
  const image = seo.image ? { url: seo.image, alt: seo.socialImageAlt || undefined } : { url: "/og", width: 1200, height: 630, alt: id.name || undefined }
  return {
    metadataBase: new URL(resolveSiteUrl(settings)),
    title: defaultTitle ? (template ? { default: defaultTitle, template } : defaultTitle) : undefined,
    description,
    robots: seo.noIndex ? { index: false } : undefined,
    icons: id.favicon || id.appleTouchIcon
      ? { ...(id.favicon ? { icon: id.favicon } : {}), ...(id.appleTouchIcon ? { apple: id.appleTouchIcon } : {}) }
      : undefined,
    openGraph: {
      siteName: id.name || undefined,
      type: "website",
      locale: ogLocale(siteLocale(settings)),
      title: seo.socialTitle || undefined,
      description: seo.socialDescription || description,
      // seo.og_image, else the card drawn from site-settings by app/og/route.tsx.
      images: [image],
    },
    twitter: { card: "summary_large_image" },
  }
}

export async function generateViewport(): Promise<Viewport> {
  const mode = await themeMode(await readSettings())
  return { colorScheme: mode === "system" ? "light dark" : mode }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, jar] = await Promise.all([readSettings(), cookies()])
  const id = siteIdentity(settings)
  const brand = id.name
  const tagline = id.tagline
  const logo = id.logo
  const url = resolveSiteUrl(settings)
  const mode = await themeMode(settings)
  // theme (theme-settings) first, then the flat brand fields, so a brand color
  // set directly on site-settings wins over the same token in the palette.
  const theme = themeCss(settings)
  const css = theme.css + brandCss(settings)
  const fontsHref = googleFontsHref(theme.fonts)

  const labels = siteLabels(settings)

  // Structured data (schema.org WebSite + Organization) for search engines,
  // from site-settings. "<" is escaped so CMS text cannot close the script tag.
  const footer = obj(settings.footer)
  const contact = obj(footer.contact)
  const sameAs = (Array.isArray(footer.social_links) ? footer.social_links : [])
    .map((s) => str(obj(s).profile_url))
    .filter((u) => /^https:\/\//.test(u))
  const jsonLd = brand
    ? JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "WebSite", name: brand, url, inLanguage: siteLocale(settings), ...(tagline ? { description: tagline } : {}) },
          {
            "@type": "Organization",
            name: id.organization || brand,
            url,
            ...(logo ? { logo } : {}),
            ...(sameAs.length ? { sameAs } : {}),
            ...(/^[^\s@<>]+@[^\s@<>]+$/.test(str(contact.email)) ? { email: str(contact.email) } : {}),
          },
        ],
      }).replace(/</g, "\\u003c")
    : null

  // cookie-notice (cookie-notice-copy): the banner shows until the visitor
  // chooses; the settings panel stays mounted so the footer can reopen it.
  const notice = obj(settings["cookie-notice"])
  const showNotice = !!str(notice.title) && !!str(notice.body)
  const consent = jar.get(CONSENT_COOKIE)?.value
  const currentConsent = consent === "accepted" || consent === "rejected" ? consent : undefined

  return (
    <html lang={siteLocale(settings)} className={`${fontBody.variable} ${fontHeading.variable}`} data-theme={mode === "system" ? undefined : mode}>
      <head>
        {/* Brand colors from site-settings. Raw HTML because <style> content must not be
            entity-escaped (the selectors contain quotes). Safe: lib/theme.ts only lets
            strict hex values through, and everything else in the string is constant. */}
        {/* Ternary, not `css &&`: an empty string would render as a text node
            inside <head>, which React rejects. */}
        {css ? <style dangerouslySetInnerHTML={{ __html: css }} /> : null}
        {/* Fonts named in theme → font_family / heading_font_family. Names are
            validated (letters, digits, spaces) in lib/theme-settings.ts. */}
        {fontsHref ? <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" /> : null}
        {fontsHref ? <link rel="stylesheet" href={fontsHref} /> : null}
        {jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} /> : null}
      </head>
      <body id="top" className="flex min-h-svh flex-col bg-background font-sans text-foreground antialiased">
        {/* Lets any page use shadcn <Tooltip> without its own provider. */}
        <TooltipProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2">
            {labels.skip}
          </a>
          {/* Each route group's layout renders <main id="main">. */}
          {children}
          {showNotice && (
            <CookieNotice
              title={str(notice.title)}
              body={<RichText html={str(notice.body)} className="flex flex-col gap-2 [&_a]:underline" />}
              acceptLabel={str(notice.accept_label) || "Terima"}
              rejectLabel={str(notice.reject_label) || "Tolak"}
              preferencesLabel={str(notice.preferences_label) || undefined}
              panel={{
                necessaryLabel: plainText(notice.necessary_label) || "Cookie yang diperlukan",
                necessaryDescription: plainText(notice.necessary_description) || "Dibutuhkan agar situs berjalan, misalnya sesi masuk dan pilihan tema. Selalu aktif.",
                optionalLabel: plainText(notice.optional_label) || "Cookie opsional",
                optionalDescription: plainText(notice.optional_description) || "Analitik dan layanan pihak ketiga yang tidak wajib.",
                saveLabel: plainText(notice.save_label) || "Simpan pilihan",
              }}
              initialOpen={!currentConsent}
              current={currentConsent}
              policy={obj(notice.policy_link).href ? <LinkItem value={notice.policy_link} /> : undefined}
            />
          )}
        </TooltipProvider>
      </body>
    </html>
  )
}
