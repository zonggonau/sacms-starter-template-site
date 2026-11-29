import Form from "next/form"
import { Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { toRoute } from "@/lib/route"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { safeHref, str, type Data } from "@/components/sacms/blocks/shared"

/** A same-site search target and its query parameter, or null when the
 * search-box settings are incomplete. */
export function searchTarget(search: Data): { action: string; param: string } | null {
  const action = safeHref(search.action_path)
  if (!action || !action.startsWith("/") || action.startsWith("//")) return null
  const param = /^[\w-]{1,30}$/.test(str(search.query_param)) ? str(search.query_param) : "q"
  return { action, param }
}

/** Compact search for the header: site-settings → search (search-box).
 * next/form navigates client-side to the editor's search page. */
export function HeaderSearch({ search, className }: { search: Data; className?: string }) {
  const target = searchTarget(search)
  if (!target) return null
  const label = str(search.label) || "Cari"
  return (
    <Form action={toRoute(target.action)} role="search" className={cn("flex items-center gap-1", className)}>
      <label htmlFor="header-search" className="sr-only">{label}</label>
      <Input
        id="header-search"
        name={target.param}
        type="search"
        placeholder={str(search.placeholder) || label}
        className="h-8 w-40 lg:w-52"
      />
      <Button type="submit" variant="ghost" size="icon-sm" aria-label={str(search.submit_label) || label}>
        <Search />
      </Button>
    </Form>
  )
}
