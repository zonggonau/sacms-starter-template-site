import { TriangleAlert } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { settingsWarnings } from "@/lib/sacms/site"

/** Development only: lists Site Settings values the starter ignored (a
 * placeholder site_url, a title pattern without %s…), so an editor or
 * developer sees why. Renders nothing in production. */
export function SettingsHints({ settings }: { settings: Record<string, unknown> }) {
  if (process.env.NODE_ENV === "production") return null
  const warnings = settingsWarnings(settings)
  if (!warnings.length) return null
  return (
    <Alert className="mb-8 border-dashed">
      <TriangleAlert />
      <AlertTitle>Periksa Pengaturan Situs (hanya tampil saat development)</AlertTitle>
      <AlertDescription>
        <ul className="list-disc pl-4">
          {warnings.map((w) => <li key={w}>{w}</li>)}
        </ul>
      </AlertDescription>
    </Alert>
  )
}
