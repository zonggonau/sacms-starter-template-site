import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { requireMember } from "@/lib/auth/session"
import { canManage } from "@/lib/auth/admin"
import { collectionFields, findCollection, getEntry, withChoices, type FieldDef } from "@/lib/sacms/collections"
import { toRoute } from "@/lib/route"
import { deleteEntry, updateEntry } from "@/app/(dashboard)/actions"
import { formatDate, str } from "@/components/sacms/blocks/shared"
import { entryTitle } from "@/components/dashboard/entry-title"
import { DeleteEntryButton } from "@/components/dashboard/delete-entry-button"
import { EntryForm } from "@/components/dashboard/entry-form"
import { PageHeader } from "@/components/dashboard/page-header"
import { ErrorState } from "@/components/sacms/state"

type Props = { params: Promise<{ slug: string; id: string }> }

export const metadata: Metadata = { title: "Edit entri · Dasbor", robots: { index: false } }

/** Saved values as the strings the form inputs expect. */
function formValue(field: FieldDef, value: unknown): string {
  if (value === null || value === undefined) return ""
  // One id, a list of ids, or populated entries → comma-separated ids.
  if (field.kind === "relation") return [value].flat().map((v) => (typeof v === "string" ? v : str((v as { id?: unknown } | null)?.id))).filter(Boolean).join(",")
  if (field.kind === "boolean") return value === true ? "true" : "false"
  if (field.kind === "datetime" && typeof value === "string") return value.slice(0, 16)
  if (field.kind === "date" && typeof value === "string") return value.slice(0, 10)
  return typeof value === "string" || typeof value === "number" ? String(value) : ""
}

export default async function EditEntryPage({ params }: Props) {
  const { slug, id } = await params
  const member = await requireMember(`/dashboard/koleksi/${encodeURIComponent(slug)}/${encodeURIComponent(id)}`)
  const found = await findCollection(slug)
  if (found.status === "error") return <ErrorState message={found.message} />
  if (found.status === "empty") notFound()
  const base = `/dashboard/koleksi/${found.data.slug}`
  if (!canManage(member)) redirect(toRoute(base))

  const [entry, fields] = await Promise.all([getEntry(slug, id), collectionFields(slug)])
  if (entry.status === "error") return <ErrorState message={entry.message} />
  if (entry.status === "empty") notFound()
  if (fields.status === "error") return <ErrorState message={fields.message} />

  const filled = await withChoices(fields.status === "ok" ? fields.data.fields : [])
  if (filled.status !== "ok") return <ErrorState message={filled.status === "error" ? filled.message : "Field tidak bisa dibaca."} />
  const defs = filled.data
  const initial = Object.fromEntries(defs.map((f) => [f.name, formValue(f, entry.data[f.name])]))
  const title = entryTitle(entry.data)
  const updated = formatDate(entry.data.updatedAt, { time: true })

  return (
    <>
      <PageHeader title={title} description={`${found.data.name}${updated ? ` · diperbarui ${updated}` : ""}`}>
        <DeleteEntryButton action={deleteEntry.bind(null, found.data.slug, id)} title={title} />
      </PageHeader>
      <EntryForm
        action={updateEntry.bind(null, found.data.slug, id)}
        fields={defs}
        initial={initial}
        status={str(entry.data.status) || undefined}
        cancelHref={toRoute(base)}
        submitLabel="Simpan perubahan"
      />
    </>
  )
}
