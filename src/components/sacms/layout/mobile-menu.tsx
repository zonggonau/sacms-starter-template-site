"use client"

import { useState } from "react"
import Link from "next/link"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Separator } from "@/components/ui/separator"
import { toRoute } from "@/lib/route"
import type { MenuLink } from "@/lib/menu-tree"

export type { MenuLink }

function Item({ href, newTab, hint, onClick, children, className }: { href: string; newTab: boolean; hint: string; onClick: () => void; children: React.ReactNode; className?: string }) {
  if (href.startsWith("/") && !newTab) return <Link href={toRoute(href)} onClick={onClick} className={className}>{children}</Link>
  return (
    <a href={href} onClick={onClick} className={className} {...(newTab ? { target: "_blank", rel: "noreferrer" } : {})}>
      {children}
      {newTab && <span className="sr-only"> {hint}</span>}
    </a>
  )
}

/** Mobile and tablet menu (site-header → mobile_menu, else menu) in a shadcn
 * Sheet. Level-1 items with children open as accordion sections; level 3
 * nests under its level-2 link. */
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
        <Button variant="ghost" size="icon-sm" aria-label={openLabel} className="lg:hidden">
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" closeLabel={closeLabel} className="w-[min(22rem,100vw)] gap-0 overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="pr-8 leading-snug">{title}</SheetTitle>
        </SheetHeader>
        <nav aria-label={navLabel} className="px-4">
          <Accordion type="multiple">
            {items.map((item, i) =>
              item.children.length > 0 ? (
                <AccordionItem key={i} value={`m${i}`}>
                  <AccordionTrigger className="px-3 py-3 hover:no-underline">{item.label}</AccordionTrigger>
                  <AccordionContent className="flex flex-col gap-1 pb-3">
                    {item.href && (
                      <Item href={item.href} newTab={item.newTab} hint={newTabHint} onClick={close} className={`${linkClass} font-medium`}>Lihat {item.label}</Item>
                    )}
                    {item.children.map((c, j) => (
                      <div key={j}>
                        {c.href ? (
                          <Item href={c.href} newTab={c.newTab} hint={newTabHint} onClick={close} className={linkClass}>{c.label}</Item>
                        ) : (
                          <p className="px-3 py-2 text-sm font-medium">{c.label}</p>
                        )}
                        {c.children.length > 0 && (
                          <div className="ml-3 flex flex-col border-l pl-2">
                            {c.children.map((g, k) => (
                              <Item key={k} href={g.href} newTab={g.newTab} hint={newTabHint} onClick={close} className={`${linkClass} text-muted-foreground`}>{g.label}</Item>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              ) : item.href ? (
                <div key={i} className="border-b last:border-b-0">
                  <Item href={item.href} newTab={item.newTab} hint={newTabHint} onClick={close} className={`${linkClass} py-3 font-medium`}>{item.label}</Item>
                </div>
              ) : null,
            )}
          </Accordion>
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
