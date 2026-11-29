"use client"

import { useState } from "react"
import Link from "next/link"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import { toRoute } from "@/lib/route"

export interface MenuLink {
  label: string
  href: string | null
  newTab: boolean
  icon?: string
  children: { label: string; href: string; newTab: boolean }[]
}

function Item({ href, newTab, hint, onClick, children, className }: { href: string; newTab: boolean; hint: string; onClick: () => void; children: React.ReactNode; className?: string }) {
  if (href.startsWith("/") && !newTab) return <Link href={toRoute(href)} onClick={onClick} className={className}>{children}</Link>
  return (
    <a href={href} onClick={onClick} className={className} {...(newTab ? { target: "_blank", rel: "noreferrer" } : {})}>
      {children}
      {newTab && <span className="sr-only"> {hint}</span>}
    </a>
  )
}

/** Mobile menu (site-header → mobile_menu, else menu) in a shadcn Sheet. */
export function MobileMenu({ items, title, openLabel, closeLabel, navLabel, newTabHint, footer }: {
  items: MenuLink[]
  title: string
  openLabel: string
  closeLabel: string
  navLabel: string
  /** site-settings → accessibility → new_tab_hint */
  newTabHint: string
  footer?: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const linkClass = "block rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={openLabel} className="md:hidden">
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" closeLabel={closeLabel} className="w-80">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <nav aria-label={navLabel} className="flex flex-col gap-1 px-4">
          {items.map((item, i) => (
            <div key={i}>
              {item.href ? (
                <Item href={item.href} newTab={item.newTab} hint={newTabHint} onClick={close} className={`${linkClass} font-medium`}>{item.label}</Item>
              ) : (
                <p className="px-3 py-2 text-sm font-medium">{item.label}</p>
              )}
              {item.children.length > 0 && (
                <div className="ml-3 flex flex-col border-l pl-2">
                  {item.children.map((c, j) => (
                    <Item key={j} href={c.href} newTab={c.newTab} hint={newTabHint} onClick={close} className={`${linkClass} text-muted-foreground`}>{c.label}</Item>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
        {footer && (
          <>
            <Separator className="my-2" />
            <div className="flex flex-col gap-2 px-4 pb-4" onClick={close}>{footer}</div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
