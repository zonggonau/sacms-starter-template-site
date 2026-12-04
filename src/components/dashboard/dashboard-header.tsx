"use client"

import { Fragment, useTransition } from "react"
import Link from "next/link"
import { toRoute } from "@/lib/route"
import { usePathname } from "next/navigation"
import { ExternalLink, LogOut, UserRound } from "lucide-react"
import { initials } from "@/lib/initials"
import type { ColorMode } from "@/lib/theme/brand"
import { ThemeToggle } from "@/components/site/theme-toggle"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"

// Breadcrumb labels for the dashboard routes. Unknown segments are not shown.
const LABELS: Record<string, string> = {
  dashboard: "Dasbor",
  koleksi: "Koleksi",
  baru: "Entri baru",
  akun: "Akun",
}

/** Top bar: sidebar toggle, breadcrumb, theme menu and the profile menu. */
export function DashboardHeader({
  member,
  collections,
  mode,
  themeLabel,
  logout,
}: {
  member: { name: string; email: string }
  collections: { slug: string; name: string }[]
  mode: ColorMode
  themeLabel?: string
  logout: () => Promise<void>
}) {
  // Collection slugs get their SaCMS name; "koleksi" has no page of its own.
  const labels: Record<string, string> = { ...LABELS, ...Object.fromEntries(collections.map((c) => [c.slug, c.name])) }
  const parts = usePathname().split("/").filter(Boolean)
  const segments = parts.flatMap((s, i) => (s in labels ? [{ label: labels[s]!, href: `/${parts.slice(0, i + 1).join("/")}`, linkable: s !== "koleksi" }] : []))
  const display = member.name || member.email
  // logout is a server action: it revokes the session and redirects home.
  const [pending, startTransition] = useTransition()

  return (
    <header className="sticky top-0 z-20 border-b bg-card">
      <div className="mx-auto flex h-14 w-full max-w-[90rem] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="hidden data-[orientation=vertical]:h-4 sm:block" />
          <Breadcrumb className="hidden sm:block">
            <BreadcrumbList>
              {segments.map((segment, i) => {
                const last = i === segments.length - 1
                return (
                  <Fragment key={segment.href}>
                    <BreadcrumbItem>
                      {last ? (
                        <BreadcrumbPage>{segment.label}</BreadcrumbPage>
                      ) : segment.linkable ? (
                        <BreadcrumbLink asChild>
                          <Link href={toRoute(segment.href)}>{segment.label}</Link>
                        </BreadcrumbLink>
                      ) : (
                        <span>{segment.label}</span>
                      )}
                    </BreadcrumbItem>
                    {!last && <BreadcrumbSeparator />}
                  </Fragment>
                )
              })}
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className="flex items-center gap-1.5">
          <ThemeToggle initial={mode} label={themeLabel} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full" aria-label={`Menu akun ${display}`}>
                <Avatar>
                  <AvatarFallback>{initials(display)}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="flex items-center gap-3 py-2.5 font-normal">
                <Avatar className="size-10">
                  <AvatarFallback>{initials(display)}</AvatarFallback>
                </Avatar>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-semibold text-foreground">{display}</span>
                  {member.name && <span className="truncate text-sm text-muted-foreground">{member.email}</span>}
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/akun">
                    <UserRound />
                    Akun saya
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/" target="_blank" rel="noopener">
                    <ExternalLink />
                    Lihat situs
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" disabled={pending} onSelect={() => startTransition(() => logout())}>
                <LogOut />
                {pending ? "Keluar…" : "Keluar"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
