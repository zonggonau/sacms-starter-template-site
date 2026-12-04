import Link from "next/link"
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
import { MobileMenu, type MenuLink } from "./mobile-menu"
import { HeaderSearch } from "./header-search"
import { LanguageSwitcher } from "@/components/sacms/blocks/detail"
import type { SiteIdentity } from "@/lib/sacms/site"
import { toRoute } from "@/lib/route"

// site-settings → header (site-header). Every field is optional: with an
// empty header the site shows the brand and the theme switcher, plus the
// member link (Masuk / Dasbor) when site-settings → enable_auth is on.


function menuLinks(value: unknown): MenuLink[] {
  return list(value)
    .filter((m) => str(m.label))
    .map((m) => ({
      label: str(m.label),
      href: safeHref(m.href),
      newTab: m.new_tab === true,
      icon: str(m.icon),
      children: list(m.children)
        .filter((c) => safeHref(c.href) && str(c.label))
        .map((c) => ({ label: str(c.label), href: safeHref(c.href)!, newTab: c.new_tab === true })),
    }))
}

/** site-header → mega_menu (mega-menu-group): each group is a dropdown with
 * its heading as the trigger, shown after the main menu. */
function megaMenuLinks(value: unknown): MenuLink[] {
  return list(value)
    .filter((g) => str(g.heading))
    .map((g) => ({
      label: str(g.heading),
      href: null,
      newTab: false,
      children: list(g.links)
        .filter((c) => safeHref(c.href) && str(c.label))
        .map((c) => ({ label: str(c.label), href: safeHref(c.href)!, newTab: c.new_tab === true })),
    }))
    .filter((g) => g.children.length > 0)
}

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
  const mega = megaMenuLinks(header.mega_menu)
  const menu = [...menuLinks(header.menu), ...mega]
  const mobile = list(header.mobile_menu).length > 0 ? [...menuLinks(header.mobile_menu), ...mega] : menu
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
    "h-auto max-h-12",
    identity.mobileLogoWidth || identity.logoWidth ? "w-[var(--logo-w-mobile,var(--logo-w))] md:w-[var(--logo-w,var(--logo-w-mobile))]" : "h-7 w-auto",
  )
  // The logo's alt text: the editor's logo_alt; empty when the brand name is
  // printed next to it (the image would only repeat it).
  const alt = identity.logoAlt || (brand ? "" : "Beranda")
  const brandLink = (
    <Link href={toRoute(identity.homeHref)} className="flex items-center gap-2 font-semibold" style={logoStyle}>
      {logo && <img src={logo} alt={alt} className={cn(logoClass, identity.logoDark && "dark:hidden")} />}
      {identity.logoDark && <img src={identity.logoDark} alt={alt} className={cn(logoClass, "hidden dark:block")} />}
      {(identity.showName ?? (!logo || !identity.logoAlt)) && brand}
      {!logo && !brand && "Beranda"}
    </Link>
  )
  const memberLink = showAuth && (
    <Button asChild variant="ghost" size="sm">
      {signedIn ? <NavLink href="/dashboard">Dasbor</NavLink> : <NavLink href="/login">Masuk</NavLink>}
    </Button>
  )
  const desktopNav = menu.length > 0 && (
    <NavigationMenu viewport={false} className="hidden md:flex">
      <NavigationMenuList>
        {menu.map((m, i) => (
          <NavigationMenuItem key={i}>
            {m.children.length > 0 ? (
              <>
                <NavigationMenuTrigger className="bg-transparent">{m.label}</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="flex w-56 flex-col gap-1 p-1">
                    {m.href && (
                      <li><NavigationMenuLink asChild><Link href={toRoute(m.href)}>{m.label}</Link></NavigationMenuLink></li>
                    )}
                    {m.children.map((c, j) => (
                      <li key={j}>
                        <NavigationMenuLink asChild>
                          <a href={c.href} {...(c.newTab ? { target: "_blank", rel: "noreferrer" } : {})}>{c.label}{c.newTab && <NewTabHint />}</a>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </>
            ) : m.href ? (
              <NavigationMenuLink asChild className="px-3 py-2 text-sm font-medium">
                {m.href.startsWith("/") && !m.newTab ? (
                  <NavLink href={m.href} className="flex-row gap-2">
                    <CmsIcon name={m.icon} />
                    {m.label}
                  </NavLink>
                ) : (
                  <a href={m.href} {...(m.newTab ? { target: "_blank", rel: "noreferrer" } : {})} className="flex-row items-center gap-2">
                    <CmsIcon name={m.icon} />
                    {m.label}
                    {m.newTab && <NewTabHint />}
                  </a>
                )}
              </NavigationMenuLink>
            ) : (
              <span className="px-3 py-2 text-sm font-medium">{m.label}</span>
            )}
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  )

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
      <div
        style={paddingStyle(header)}
        className={cn(
          "site-container mx-auto flex max-w-5xl gap-4 px-4 py-3",
          "min-h-[var(--header-h-mobile,3.5rem)] md:min-h-[var(--header-h,4rem)]",
          centered ? "flex-col items-center md:py-4" : "items-center justify-between",
        )}
      >
        {brandLink}
        <nav aria-label={labels.primaryNav} className={cn("flex items-center gap-1", centered && "w-full justify-center")}>
          {desktopNav}
          <div className="hidden md:block"><Action value={header.action} look={look} /></div>
          {header.show_search === true && <HeaderSearch search={search} className="hidden md:flex" />}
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
        </nav>
      </div>
    </header>
  )
}
