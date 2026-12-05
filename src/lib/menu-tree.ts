// site-settings → header menu as a tree of up to three levels.
//
// Level 1: header.menu (menu-item).
// Level 2: menu-item.children (link-item).
// Level 3: header.mega_menu (mega-menu-group) whose heading equals the label
//          of a level-2 link (case and spacing ignored). Its links nest under
//          that link. A group that matches no level-2 link becomes its own
//          level-1 dropdown, after the main menu.
//
// No `@/` imports, so node --test can load it directly.

export interface NavLeaf {
  label: string
  href: string
  newTab: boolean
}

export interface NavGroup {
  label: string
  href: string | null
  newTab: boolean
  children: NavLeaf[]
}

export interface MenuLink {
  label: string
  href: string | null
  newTab: boolean
  icon?: string
  children: NavGroup[]
}

type Rec = Record<string, unknown>
type SafeHref = (value: unknown) => string | null

function rows(value: unknown): Rec[] {
  return Array.isArray(value) ? value.filter((v): v is Rec => !!v && typeof v === "object" && !Array.isArray(v)) : []
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : ""
}

function key(label: string): string {
  return label.toLocaleLowerCase("id").replace(/\s+/g, " ").trim()
}

function leaves(value: unknown, safe: SafeHref): NavLeaf[] {
  return rows(value).flatMap((l) => {
    const href = safe(l.href)
    const label = text(l.label)
    return href && label ? [{ label, href, newTab: l.new_tab === true }] : []
  })
}

/** Builds the menu tree. `safe` validates each href (pass safeHref). */
export function buildMenu(menu: unknown, megaMenu: unknown, safe: SafeHref): MenuLink[] {
  const tree: MenuLink[] = rows(menu)
    .filter((m) => text(m.label))
    .map((m) => ({
      label: text(m.label),
      href: safe(m.href),
      newTab: m.new_tab === true,
      icon: text(m.icon),
      children: leaves(m.children, safe).map((c) => ({ ...c, children: [] as NavLeaf[] })),
    }))

  const extra: MenuLink[] = []
  for (const g of rows(megaMenu)) {
    const heading = text(g.heading)
    const links = leaves(g.links, safe)
    if (!heading || links.length === 0) continue
    const target = tree.flatMap((m) => m.children).find((c) => key(c.label) === key(heading))
    if (target) target.children.push(...links)
    else extra.push({ label: heading, href: null, newTab: false, children: links.map((l) => ({ ...l, children: [] })) })
  }
  return [...tree, ...extra]
}
