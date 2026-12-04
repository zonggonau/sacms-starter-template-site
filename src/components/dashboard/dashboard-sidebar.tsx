"use client"

import Link from "next/link"
import type { Route } from "next"
import { usePathname } from "next/navigation"
import { Database, ExternalLink, LayoutDashboard, UserRound } from "lucide-react"
import { toRoute } from "@/lib/route"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"

type NavItem = { href: Route; label: string; Icon: typeof Database }

/**
 * Dashboard navigation: brand on top, grouped links, collapses to icons.
 * "Koleksi" lists every Content Type in the workspace (read by the layout),
 * so a new collection appears without a code change.
 */
export function DashboardSidebar({ brand, logo, collections }: { brand: string; logo?: string; collections: { slug: string; name: string }[] }) {
  const pathname = usePathname()
  const GROUPS: { label: string; items: NavItem[] }[] = [
    { label: "Umum", items: [{ href: "/dashboard", label: "Ringkasan", Icon: LayoutDashboard }] },
    ...(collections.length
      ? [{ label: "Koleksi", items: collections.map((c) => ({ href: toRoute(`/dashboard/koleksi/${c.slug}`), label: c.name, Icon: Database })) }]
      : []),
    { label: "Pengguna", items: [{ href: "/dashboard/akun", label: "Akun", Icon: UserRound }] },
  ]
  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`))

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg" tooltip={brand || "Dasbor"}>
              <Link href="/dashboard">
                <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-primary text-primary-foreground">
                  {logo ? <img src={logo} alt="" className="size-full object-contain" /> : <LayoutDashboard className="size-4" aria-hidden />}
                </span>
                <span className="flex min-w-0 flex-col leading-tight">
                  <span className="truncate font-semibold">{brand || "Dasbor"}</span>
                  <span className="truncate text-xs text-muted-foreground">Panel admin</span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {GROUPS.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map(({ href, label, Icon }) => (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive(href)}
                      tooltip={label}
                      className="data-[active=true]:bg-primary/10 data-[active=true]:text-foreground"
                    >
                      <Link href={href} aria-current={isActive(href) ? "page" : undefined}>
                        <Icon aria-hidden />
                        <span>{label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Lihat situs">
                  <Link href="/" target="_blank" rel="noopener">
                    <ExternalLink aria-hidden />
                    <span>Lihat situs</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
