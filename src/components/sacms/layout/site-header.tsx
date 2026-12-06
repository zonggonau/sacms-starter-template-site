import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import { ThemeToggle } from "@/components/site/theme-toggle"
import { NavLink } from "@/components/site/nav-link"
import type { ColorMode } from "@/lib/theme/brand"
import { Action, CmsIcon, NO_LOOK, NewTabHint, paddingStyle, list, num, obj, safeHref, str, type ButtonLook, type Data } from "@/components/sacms/blocks/shared"
import { ANNOUNCEMENT_COOKIE } from "@/lib/cookie-names"
import { Dismissible } from "./dismiss"
import { MobileMenu } from "./mobile-menu"
import { buildMenu, type MenuLink } from "@/lib/menu-tree"
import { HeaderSearch } from "./header-search"
import { LanguageSwitcher } from "@/components/sacms/blocks/detail"
import type { SiteIdentity } from "@/lib/sacms/site"
import { toRoute } from "@/lib/route"

// site-settings → header (site-header). Every field is optional: with an
// empty header the site shows the brand and the theme switcher, plus the
// member link (Masuk / Dasbor) when site-settings → enable_auth is on.


/** Short stable key for an announcement, so dismissing one does not hide the next. */
function announcementKey(a: Data): string {
  const text = `${str(a.message)}|${str(obj(a.link).href)}`
  let h = 0
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

export function AnnouncementBar({ value, dismissedKey }: { value: unknown; dismissedKey?: string }) {
  const a = obj(value)
  if (!str(a.message)) return null
  const now = Date.now()
  const starts = Date.parse(str(a.starts_at))
  const ends = Date.parse(str(a.ends_at))
  if ((Number.isFinite(starts) && now < starts) || (Number.isFinite(ends) && now > ends)) return null
  const key = announcementKey(a)
  if (a.dismissible === true && dismissedKey === key) return null
  const link = obj(a.link)
  const href = safeHref(link.href)
  const content = (
    <p className="flex-1 text-center">
      {str(a.message)}
      {href && str(link.label) && (
        <>
          {" "}
          <a href={href} className="font-medium underline underline-offset-4" {...(link.new_tab === true ? { target: "_blank", rel: "noreferrer" } : {})}>{str(link.label)}{link.new_tab === true && <NewTabHint />}</a>
        </>
      )}
    </p>
  )
  const className = "flex items-center gap-2 bg-primary px-4 py-2 text-sm text-primary-foreground"
  return a.dismissible === true ? (
    <Dismissible cookie={ANNOUNCEMENT_COOKIE} value={key} label="Tutup pengumuman" className={className}>{content}</Dismissible>
  ) : (
    <div className={className}>{content}</div>
  )
}

export function SiteHeader({ header, identity, search = {}, languages = {}, showAuth = false, signedIn, mode, look = NO_LOOK, labels, dismissedKey }: {
  header: Data
  /** site-settings → brand (brand-identity), see lib/sacms/site.ts. */
  identity: SiteIdentity
  /** site-settings → search (search-box); shown when header.show_search is on. */
  search?: Data
  /** site-settings → language_switcher; shown when it has options. */
  languages?: Data
  /** site-settings → enable_auth: show the member link. */
  showAuth?: boolean
  signedIn: boolean
  mode: ColorMode
  look?: ButtonLook
  labels: { primaryNav: string; themeSwitcher: string; newTab: string }
  dismissedKey?: string
}) {
  const menu = buildMenu(header.menu, header.mega_menu, safeHref)
  const mobile = list(header.mobile_menu).length > 0 ? buildMenu(header.mobile_menu, header.mega_menu, safeHref) : menu
  const centered = header.layout === "centered"
  const sticky = header.sticky === true
  const transparent = header.surface === "transparent"
  const showTheme = header.show_theme_switcher !== false
  const desktopH = num(header.desktop_height)
  const mobileH = num(header.mobile_height)
  const style = {
    ...(desktopH ? { "--header-h": `${Math.max(48, Math.min(160, desktopH))}px` } : {}),
    ...(mobileH ? { "--header-h-mobile": `${Math.max(48, Math.min(128, mobileH))}px` } : {}),
  } as React.CSSProperties

  const brand = identity.name
  const logo = identity.logo
  // Logo width from brand-identity (px), mobile first; height follows.
  const logoStyle = {
    ...(identity.mobileLogoWidth ? { "--logo-w-mobile": `${identity.mobileLogoWidth}px` } : {}),
    ...(identity.logoWidth ? { "--logo-w": `${identity.logoWidth}px` } : {}),
  } as React.CSSProperties
  const logoClass = cn(
    "h-auto max-h-11 shrink-0 md:max-h-12",
    identity.mobileLogoWidth || identity.logoWidth ? "w-[var(--logo-w-mobile,var(--logo-w))] md:w-[var(--logo-w,var(--logo-w-mobile))]" : "h-9 w-auto md:h-11",
  )
  // The logo's alt text: the editor's logo_alt; empty when the brand name is
  // printed next to it (the image would only repeat it).
  const alt = identity.logoAlt || (brand ? "" : "Beranda")
  const showName = (identity.showName ?? (!logo || !identity.logoAlt)) && !!brand
  // A long site name wraps to at most two lines next to the logo.
  const brandLink = (
    <Link href={toRoute(identity.homeHref)} className="flex min-w-0 items-center gap-3" style={logoStyle}>
      {logo && <img src={logo} alt={alt} className={cn(logoClass, identity.logoDark && "dark:hidden")} />}
      {identity.logoDark && <img src={identity.logoDark} alt={alt} className={cn(logoClass, "hidden dark:block")} />}
      {showName && (
        <span className="flex min-w-0 flex-col">
          <span className="line-clamp-2 font-display text-[0.95rem] leading-tight font-extrabold tracking-tight text-balance sm:text-lg">{brand}</span>
          {/* Agency template: the tagline only shows in the centered layout; the
              classic header is one clean row. */}
          {centered && identity.tagline && <span className="hidden truncate text-xs text-muted-foreground sm:block">{identity.tagline}</span>}
        </span>
      )}
      {!logo && !brand && <span className="font-semibold">Beranda</span>}
    </Link>
  )
  const memberLink = showAuth && (
    <Button asChild variant="ghost" size="sm">
      {signedIn ? <NavLink href="/dashboard">Dasbor</NavLink> : <NavLink href="/login">Masuk</NavLink>}
    </Button>
  )
  const desktopNav = menu.length > 0 && <MegaMenu items={menu} centered={centered} />

  return (
    <header
      style={style}
      className={cn(
        "z-40",
        sticky && "sticky top-0",
        transparent ? "bg-transparent" : "bg-background/95 supports-[backdrop-filter]:bg-background/80 supports-[backdrop-filter]:backdrop-blur",
        // show_divider: line under the header. Empty keeps the template's line
        // on a solid header.
        (header.show_divider === true || (header.show_divider !== false && !transparent)) && "border-b",
      )}
    >
      <AnnouncementBar value={header.announcement} dismissedKey={dismissedKey} />
      {/* Agency template: one row (brand, menu, tools) on large screens for
          the classic layout; the centered layout keeps the menu on its own
          row. The row is the mega menu's positioning box. */}
      <div
        style={paddingStyle(header)}
        className={cn(
          "site-container relative mx-auto flex max-w-5xl gap-4 px-4 py-3",
          "min-h-[var(--header-h-mobile,3.5rem)] md:min-h-[var(--header-h,4.5rem)]",
          centered ? "flex-col items-center md:py-4" : "items-center justify-between",
        )}
      >
        {brandLink}
        {!centered && desktopNav && (
          <nav aria-label={labels.primaryNav} className="hidden min-w-0 flex-1 justify-center lg:flex"><MegaMenu items={menu} centered /></nav>
        )}
        <div className={cn("flex shrink-0 items-center gap-1", centered && "w-full justify-center")}>
          {header.show_search === true && <HeaderSearch search={search} className="hidden lg:flex" />}
          <div className="hidden md:block"><Action value={header.action} look={look} /></div>
          {Object.keys(languages).length > 0 && <LanguageSwitcher data={languages} look={look} id="lang" query={{}} />}
          {memberLink}
          {showTheme && <ThemeToggle initial={mode} label={labels.themeSwitcher} />}
          {mobile.length > 0 && (
            <MobileMenu
              items={mobile}
              title={brand || "Menu"}
              openLabel={str(header.mobile_menu_open_label) || "Buka menu"}
              closeLabel={str(header.mobile_menu_close_label) || "Tutup menu"}
              navLabel={labels.primaryNav}
              newTabHint={labels.newTab}
              footer={
                obj(header.action).url || header.show_search === true ? (
                  <>
                    {header.show_search === true && <HeaderSearch search={search} />}
                    {obj(header.action).url ? <Action value={header.action} look={look} className="w-full" /> : null}
                  </>
                ) : undefined
              }
            />
          )}
        </div>
      </div>
      {centered && desktopNav && (
        <nav aria-label={labels.primaryNav} className="hidden border-t lg:block">
          <div className="site-container relative mx-auto max-w-5xl px-4">{desktopNav}</div>
        </nav>
      )}
    </header>
  )
}

const triggerClass = "h-9 rounded-full bg-transparent px-3.5 hover:bg-accent hover:text-accent-foreground focus:bg-accent data-[state=open]:bg-accent data-[state=open]:text-accent-foreground data-[state=open]:hover:bg-accent"

function MenuAnchor({ href, newTab, className, children }: { href: string; newTab: boolean; className?: string; children: React.ReactNode }) {
  return (
    <NavigationMenuLink asChild className={className}>
      {href.startsWith("/") && !newTab ? (
        <Link href={toRoute(href)}>{children}</Link>
      ) : (
        <a href={href} {...(newTab ? { target: "_blank", rel: "noreferrer" } : {})}>{children}{newTab && <NewTabHint />}</a>
      )}
    </NavigationMenuLink>
  )
}

/** Desktop mega menu: each level-1 item with children opens a full-width
 * panel; level-2 links are column headings and level-3 links sit under them. */
function MegaMenu({ items, centered }: { items: MenuLink[]; centered: boolean }) {
  return (
    <NavigationMenu viewport={false} className="static w-full max-w-none justify-start [&>div]:w-full">
      <NavigationMenuList className={cn("gap-0", centered ? "justify-center" : "justify-start")}>
        {items.map((m, i) => (
          <NavigationMenuItem key={i} className="static">
            {m.children.length > 0 ? (
              <>
                <NavigationMenuTrigger className={triggerClass}>{m.label}</NavigationMenuTrigger>
                <NavigationMenuContent className="md:right-0 md:left-0 md:mt-1! md:rounded-2xl! md:p-0 md:shadow-xl">
                  <div className="grid gap-6 p-6 md:grid-cols-[13rem_1fr]">
                    <div className="flex flex-col gap-2 border-r pr-6">
                      <p className="text-lg font-semibold">{m.label}</p>
                      {m.href && (
                        <MenuAnchor href={m.href} newTab={m.newTab} className="flex-row items-center gap-1 p-0 font-medium text-primary hover:bg-transparent focus:bg-transparent">
                          Lihat {m.label} <ArrowRight aria-hidden className="size-4" />
                        </MenuAnchor>
                      )}
                    </div>
                    <ul className={cn("grid gap-x-6 gap-y-4", m.children.length >= 3 ? "grid-cols-3" : "grid-cols-2")}>
                      {m.children.map((c, j) => (
                        <li key={j} className="flex min-w-0 flex-col gap-1">
                          {c.href ? (
                            <MenuAnchor href={c.href} newTab={c.newTab} className="font-semibold">{c.label}</MenuAnchor>
                          ) : (
                            <p className="p-2 text-sm font-semibold">{c.label}</p>
                          )}
                          {c.children.length > 0 && (
                            <ul className="ml-2 flex flex-col border-l pl-2">
                              {c.children.map((g, k) => (
                                <li key={k}><MenuAnchor href={g.href} newTab={g.newTab} className="py-1 text-muted-foreground">{g.label}</MenuAnchor></li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </NavigationMenuContent>
              </>
            ) : m.href ? (
              <NavigationMenuLink asChild className="h-9 flex-row items-center gap-2 rounded-full px-3.5 font-medium hover:bg-accent hover:text-accent-foreground">
                {m.href.startsWith("/") && !m.newTab ? (
                  <NavLink href={m.href} className="flex-row gap-2">
                    <CmsIcon name={m.icon} />
                    {m.label}
                  </NavLink>
                ) : (
                  <a href={m.href} target={m.newTab ? "_blank" : undefined} rel={m.newTab ? "noreferrer" : undefined}>
                    <CmsIcon name={m.icon} />
                    {m.label}
                    {m.newTab && <NewTabHint />}
                  </a>
                )}
              </NavigationMenuLink>
            ) : null}
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  )
}
