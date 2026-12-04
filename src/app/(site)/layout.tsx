import { cookies } from "next/headers"
import { SiteHeader } from "@/components/sacms/layout/site-header"
import { SiteFooter } from "@/components/sacms/layout/site-footer"
import { SettingsHints } from "@/components/sacms/layout/settings-hints"
import { obj, str } from "@/components/sacms/blocks/shared"
import { ANNOUNCEMENT_COOKIE } from "@/lib/cookie-names"
import { readSiteSettings, siteIdentity, siteLabels } from "@/lib/sacms/site"
import { themeMode } from "@/lib/theme/mode"
import { themeCss } from "@/lib/theme/settings"
import { hasSessionCookie } from "@/lib/auth/session"
import { authEnabled } from "@/lib/config"

// Layout for the public site and the member area: header, content, footer,
// all from site-settings. Login and register use (auth)/layout.tsx instead.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, signedIn, jar] = await Promise.all([readSiteSettings(), hasSessionCookie(), cookies()])
  const identity = siteIdentity(settings)
  const labels = siteLabels(settings)
  const notice = obj(settings["cookie-notice"])
  const cookiePreferences = str(notice.title) && str(notice.body) ? str(notice.preferences_label) || undefined : undefined
  return (
    <>
      <SiteHeader
        header={obj(settings.header)}
        identity={identity}
        search={obj(settings.search)}
        languages={obj(settings.language_switcher)}
        showAuth={authEnabled(settings)}
        signedIn={signedIn}
        mode={await themeMode(settings)}
        look={themeCss(settings).button}
        labels={labels}
        dismissedKey={jar.get(ANNOUNCEMENT_COOKIE)?.value}
      />
      <main id="main" className="site-container mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <SettingsHints settings={settings} />
        {children}
      </main>
      <SiteFooter footer={obj(settings.footer)} brand={identity.name} tagline={identity.tagline} navLabel={labels.footerNav} cookiePreferences={cookiePreferences} />
    </>
  )
}
