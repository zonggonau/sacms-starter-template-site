import Link from "next/link"
import { cookies } from "next/headers"
import { logout } from "@/app/(auth)/actions"
import { requireMember } from "@/lib/auth/session"
import { readSiteSettings, siteIdentity, siteLabels } from "@/lib/sacms/site"
import { themeMode } from "@/lib/theme/mode"
import { SIDEBAR_COOKIE } from "@/lib/cookie-names"
import { listCollections } from "@/lib/sacms/collections"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

// Layout for the member dashboard (/dashboard/*): sidebar, top bar with
// breadcrumb and profile menu, content, footer. No site header or footer.
// proxy.ts sends visitors without a session to /login first; requireMember()
// checks the session against SaCMS, and each page checks it again with its
// own path for ?next=.
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [member, settings, jar, collections] = await Promise.all([requireMember("/dashboard"), readSiteSettings(), cookies(), listCollections()])
  const nav = collections.status === "ok" ? collections.data.map(({ slug, name }) => ({ slug, name })) : []
  const identity = siteIdentity(settings)
  const labels = siteLabels(settings)
  return (
    <SidebarProvider defaultOpen={jar.get(SIDEBAR_COOKIE)?.value !== "false"}>
      <DashboardSidebar brand={identity.name} logo={identity.logo || undefined} collections={nav} />
      <SidebarInset id="main" className="min-w-0 bg-muted/40">
        <DashboardHeader
          member={{ name: member.name ?? "", email: member.email }}
          collections={nav}
          mode={await themeMode(settings)}
          themeLabel={labels.themeSwitcher}
          logout={logout}
        />
        <div className="mx-auto flex w-full max-w-[90rem] flex-1 flex-col gap-6 px-4 py-6 sm:px-6">{children}</div>
        <footer className="mx-auto flex w-full max-w-[90rem] flex-wrap items-center justify-between gap-3 px-4 py-4 text-sm text-muted-foreground sm:px-6">
          <p>
            © {new Date().getFullYear()} {identity.name}
          </p>
          <Link href="/" className="hover:text-foreground">
            Kembali ke situs
          </Link>
        </footer>
      </SidebarInset>
    </SidebarProvider>
  )
}
