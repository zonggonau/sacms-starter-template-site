import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/site/theme-toggle"
import { readSiteSettings, siteIdentity, siteLabels } from "@/lib/sacms/site"
import { themeMode } from "@/lib/theme/mode"
import { requireAuthFeature } from "@/lib/auth/feature"

// Layout for /login and /register: no site header or footer, just the brand,
// a way back, the theme toggle, and the form centered on the page. The root
// layout still supplies the theme, fonts and cookie notice.
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  await requireAuthFeature()
  const settings = await readSiteSettings()
  const identity = siteIdentity(settings)
  const brand = identity.name
  const logo = identity.logo
  const labels = siteLabels(settings)
  return (
    <div className="flex min-h-svh flex-1 flex-col bg-muted/40">
      <div className="flex items-center justify-between gap-4 p-4">
        <Button asChild variant="ghost" size="sm">
          <Link href="/">
            <ArrowLeft />
            Beranda
          </Link>
        </Button>
        <ThemeToggle initial={await themeMode(settings)} label={labels.themeSwitcher} />
      </div>
      <main id="main" className="flex flex-1 flex-col items-center justify-center gap-6 px-4 pb-16">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
          {logo && <img src={logo} alt={identity.logoAlt || (brand ? "" : "Beranda")} className={identity.logoDark ? "h-9 w-auto dark:hidden" : "h-9 w-auto"} />}
          {identity.logoDark && <img src={identity.logoDark} alt={identity.logoAlt || (brand ? "" : "Beranda")} className="hidden h-9 w-auto dark:block" />}
          {(identity.showName ?? (!logo || !identity.logoAlt)) && brand}
        </Link>
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  )
}
