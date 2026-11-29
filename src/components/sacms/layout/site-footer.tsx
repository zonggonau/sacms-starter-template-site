import { ArrowUp, Mail, MapPin, MessageCircle, Phone } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { CmsIcon, LinkItem, NewTabHint, paddingStyle, list, obj, phoneParts, safeHref, safeUrl, str, type Data } from "@/components/sacms/blocks/shared"
import { Newsletter } from "@/components/sacms/blocks/forms"
import { CookiePreferencesButton } from "@/components/sacms/layout/cookie-notice"
import { CmsText, hasText } from "@/components/sacms/cms-text"

// site-settings → footer (site-footer). With an empty footer the site shows
// the © line and tagline from site-settings, as before.

const SURFACE: Record<string, string> = { muted: "bg-muted", accent: "bg-accent text-accent-foreground" }

function Contact({ value }: { value: unknown }) {
  const c = obj(value)
  const phone = phoneParts(c.phone)
  const wa = phoneParts(c.whatsapp)
  const email = str(c.email)
  if (!str(c.name) && !phone && !wa && !email && !hasText(c.address)) return null
  return (
    <address className="flex flex-col gap-2 not-italic">
      {str(c.name) && <p className="font-medium text-foreground">{str(c.name)}</p>}
      {hasText(c.address) && <p className="flex gap-2 whitespace-pre-line"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden /><CmsText value={c.address} /></p>}
      {phone && <a href={`tel:${phone.digits}`} className="flex items-center gap-2 hover:text-foreground"><Phone className="size-4" aria-hidden />{phone.label}</a>}
      {wa && <a href={`https://wa.me/${wa.digits.replace(/^\+/, "")}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-foreground"><MessageCircle className="size-4" aria-hidden />{wa.label}<NewTabHint /></a>}
      {email && /^[^\s@<>]+@[^\s@<>]+$/.test(email) && <a href={`mailto:${email}`} className="flex items-center gap-2 hover:text-foreground"><Mail className="size-4" aria-hidden />{email}</a>}
    </address>
  )
}

export function SiteFooter({ footer, brand, tagline, navLabel, cookiePreferences }: {
  footer: Data; brand: string; tagline: string; navLabel: string
  /** site-settings → cookie-notice → preferences_label, when the notice is set up. */
  cookiePreferences?: string
}) {
  const columns = list(footer.columns).filter((c) => str(c.title))
  const social = list(footer.social_links).filter((s) => safeUrl(s.profile_url) && (str(s.label) || str(s.platform)))
  const legal = list(footer.legal_links).filter((l) => safeHref(l.href) && str(l.label))
  // site-footer → utility_links (utility-links): sitemap, accessibility, help…
  const utility = obj(footer.utility_links)
  const utilityItems = list(utility.items).filter((l) => safeHref(l.href) && str(l.label))
  const stacked = footer.layout === "stacked"
  const full = footer.width === "full"
  const year = new Date().getFullYear()
  const copyright = str(footer.copyright) || (brand ? `© ${year} ${brand}` : "")
  const hasNewsletter = !!str(obj(footer.newsletter).heading) || !!str(obj(footer.newsletter).email_label)
  const rich = columns.length > 0 || social.length > 0 || hasNewsletter || hasText(footer.description) || Object.keys(obj(footer.contact)).length > 0

  return (
    <footer className={cn("text-sm text-muted-foreground", footer.show_divider !== false && "border-t", SURFACE[str(footer.surface)])}>
      <div style={paddingStyle(footer)} className={cn("site-container mx-auto flex flex-col gap-8 px-4 py-10", !full && "max-w-5xl")}>
        {rich && (
          <div className={cn("grid gap-8", stacked ? "grid-cols-1" : "sm:grid-cols-2 lg:grid-cols-4")}>
            <div className="flex flex-col gap-3">
              {brand && <p className="font-semibold text-foreground">{brand}</p>}
              {hasText(footer.description) && <p><CmsText value={footer.description} /></p>}
              {!hasText(footer.description) && tagline && <p>{tagline}</p>}
              <Contact value={footer.contact} />
              {social.length > 0 && (
                <ul className="flex flex-wrap gap-1">
                  {social.map((s, i) => (
                    <li key={i}>
                      <Button asChild variant="ghost" size="sm">
                        <a href={safeUrl(s.profile_url)!} target="_blank" rel="noreferrer me" aria-label={str(s.label) || str(s.platform)}>
                          <CmsIcon name={s.icon} />
                          {str(s.label) || str(s.platform)}
                          <NewTabHint />
                        </a>
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {columns.length > 0 && (
              <nav aria-label={navLabel} className={cn("grid gap-8 sm:col-span-1 lg:col-span-2", columns.length > 1 && "grid-cols-2")}>
                {columns.map((col, i) => (
                  <div key={i} className="flex flex-col gap-3">
                    <p className="font-medium text-foreground">{str(col.title)}</p>
                    <ul className="flex flex-col gap-2">
                      {list(col.links).filter((l) => safeHref(l.href) && str(l.label)).map((l, j) => (
                        <li key={j}><LinkItem value={l} className="text-muted-foreground hover:text-foreground" /></li>
                      ))}
                    </ul>
                  </div>
                ))}
              </nav>
            )}
            {hasNewsletter && <Newsletter value={footer.newsletter} id="footer-newsletter" compact />}
          </div>
        )}
        {rich && <Separator />}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {copyright && <span>{copyright}</span>}
            {!rich && tagline && <span>{tagline}</span>}
            {legal.map((l, i) => <LinkItem key={i} value={l} className="text-muted-foreground hover:text-foreground" />)}
            {utilityItems.length > 0 && (
              <nav aria-label={str(utility.label) || navLabel} className="flex flex-wrap items-center gap-x-4 gap-y-1">
                {utilityItems.map((l, i) => <LinkItem key={i} value={l} className="text-muted-foreground hover:text-foreground" />)}
              </nav>
            )}
            {cookiePreferences && <CookiePreferencesButton label={cookiePreferences} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline" />}
          </div>
          {footer.show_back_to_top === true && (
            <Button asChild variant="ghost" size="sm">
              <a href="#top"><ArrowUp />{str(footer.back_to_top_label) || "Kembali ke atas"}</a>
            </Button>
          )}
        </div>
      </div>
    </footer>
  )
}
