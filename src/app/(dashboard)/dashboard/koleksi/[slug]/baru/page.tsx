import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { requireMember } from "@/lib/auth/session"
import { canManage } from "@/lib/auth/admin"
import { collectionFields, findCollection, withChoices } from "@/lib/sacms/collections"
import { toRoute } from "@/lib/route"
import { createEntry } from "@/app/(dashboard)/actions"
import { EntryForm } from "@/components/dashboard/entry-form"
import { PageHeader } from "@/components/dashboard/page-header"
import { ErrorState } from "@/components/sacms/state"

type Props = { params: Promise<{ slug: string }> }

export const metadata: Metadata = { title: "Entri baru · Dasbor", robots: { index: false } }

export default async function NewEntryPage({ params }: Props) {
  const { slug } = await params
  const member = await requireMember(`/dashboard/koleksi/${encodeURIComponent(slug)}/baru`)
  const found = await findCollection(slug)
  if (found.status === "error") return <ErrorState message={found.message} />
  if (found.status === "empty") notFound()
  const base = `/dashboard/koleksi/${found.data.slug}`
  if (!canManage(member)) redirect(toRoute(base))

  const fields = await collectionFields(slug)
  if (fields.status === "error") return <ErrorState message={fields.message} />

  const defs = await withChoices(fields.status === "ok" ? fields.data.fields : [])
  if (defs.status !== "ok") return <ErrorState message={defs.status === "error" ? defs.message : "Field tidak bisa dibaca."} />

  return (
    <>
      <PageHeader title={`Entri baru · ${found.data.name}`} description="Simpan sebagai draf dulu, atau langsung terbitkan." />
      <EntryForm
        action={createEntry.bind(null, found.data.slug)}
        fields={defs.data}
        cancelHref={toRoute(base)}
        submitLabel="Simpan entri"
      />
    </>
  )
}
