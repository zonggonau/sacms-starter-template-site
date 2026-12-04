import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CheckCircle2, ChevronLeft, ChevronRight, Info, Pencil, Plus } from "lucide-react"
import { requireMember } from "@/lib/auth/session"
import { canManage, devOpenAccess } from "@/lib/auth/admin"
import { findCollection, listEntries, STATUS_FILTERS, type StatusFilter } from "@/lib/sacms/collections"
import { toRoute } from "@/lib/route"
import { deleteEntry } from "@/app/(dashboard)/actions"
import { formatDate, str } from "@/components/sacms/blocks/shared"
import { entryTitle } from "@/components/dashboard/entry-title"
import { DeleteEntryButton } from "@/components/dashboard/delete-entry-button"
import { PageHeader } from "@/components/dashboard/page-header"
import { EmptyState, ErrorState } from "@/components/sacms/state"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ p?: string; status?: string; saved?: string }> }

const FILTER_LABEL: Record<StatusFilter, string> = { PUBLISHED: "Terbit", DRAFT: "Draf" }
const STATUS_LABEL: Record<string, string> = { PUBLISHED: "Terbit", DRAFT: "Draf", IN_REVIEW: "Ditinjau", ARCHIVED: "Diarsipkan", SCHEDULED: "Terjadwal" }
const SAVED: Record<string, string> = { created: "Entri dibuat.", updated: "Perubahan disimpan.", deleted: "Entri dihapus." }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await findCollection((await params).slug)
  return { title: `${found.status === "ok" ? found.data.name : "Koleksi"} · Dasbor`, robots: { index: false } }
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const { slug } = await params
  const query = await searchParams
  const member = await requireMember(`/dashboard/koleksi/${encodeURIComponent(slug)}`)
  const manage = canManage(member)
  // Members who cannot manage entries only see what is already public. A
  // manager without a choice lands on drafts when nothing is published yet.
  const found = await findCollection(slug)
  const counts = found.status === "ok" ? found.data : { published: 0, draft: 0 }
  const chosen = STATUS_FILTERS.find((s) => s === query.status)
  const status: StatusFilter = !manage ? "PUBLISHED" : (chosen ?? (counts.published === 0 && counts.draft > 0 ? "DRAFT" : "PUBLISHED"))
  const page = Math.min(Math.max(1, Number.parseInt(query.p ?? "1", 10) || 1), 10_000)
  const result = await listEntries(slug, page, status)

  if (result.status === "error") return <><PageHeader title="Koleksi" /><ErrorState message={result.message} /></>
  if (result.status === "empty") notFound()

  const { collection, entries, total, totalPages } = result.data
  const base = `/dashboard/koleksi/${collection.slug}`
  const href = (next: { p?: number; status?: StatusFilter }) => {
    const qs = new URLSearchParams()
    qs.set("status", next.status ?? status)
    if ((next.p ?? 1) > 1) qs.set("p", String(next.p))
    return toRoute(qs.size ? `${base}?${qs}` : base)
  }

  return (
    <>
      <PageHeader title={collection.name} description={`Entri Content Type "${collection.slug}", terbaru di atas.`}>
        {manage && (
          <Button asChild>
            <Link href={toRoute(`${base}/baru`)}>
              <Plus />
              Tambah entri
            </Link>
          </Button>
        )}
      </PageHeader>

      {query.saved && SAVED[query.saved] && (
        <Alert role="status" className="border-success-foreground/20 bg-success text-success-foreground [&>[data-slot=alert-description]]:text-success-foreground/90">
          <CheckCircle2 />
          <AlertDescription>{SAVED[query.saved]}</AlertDescription>
        </Alert>
      )}
      {!manage && (
        <Alert>
          <Info />
          <AlertDescription>
            Akun Anda ({member.email}, peran {member.role}) hanya bisa melihat entri yang sudah terbit. Untuk mengelola entri, tambahkan email ini ke
            SACMS_ADMIN_EMAILS atau beri peran admin di SaCMS Members.
          </AlertDescription>
        </Alert>
      )}
      {manage && devOpenAccess() && (
        <Alert>
          <Info />
          <AlertDescription>
            Mode pengembangan: SACMS_ADMIN_EMAILS belum diisi, jadi semua member boleh mengelola entri. Di produksi hanya email atau peran yang
            terdaftar yang bisa. Isi SACMS_ADMIN_EMAILS={member.email} sebelum deploy.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <CardTitle>{total} entri {FILTER_LABEL[status].toLowerCase()}</CardTitle>
            <CardDescription>
              Halaman {page} dari {totalPages}
            </CardDescription>
          </div>
          {manage && (
            <ButtonGroup aria-label="Saring status">
              {STATUS_FILTERS.map((s) => (
                <Button key={s} asChild size="sm" variant={s === status ? "secondary" : "outline"}>
                  <Link href={href({ status: s })} aria-current={s === status ? "page" : undefined}>
                    {FILTER_LABEL[s]}
                    <Badge variant="outline" className="ml-1 tabular-nums">{s === "PUBLISHED" ? collection.published : collection.draft}</Badge>
                  </Link>
                </Button>
              ))}
            </ButtonGroup>
          )}
        </CardHeader>
        <CardContent>
          {entries.length === 0 ? (
            <EmptyState
              title="Belum ada entri"
              description={manage ? "Klik Tambah entri untuk membuat entri pertama." : `Koleksi ${collection.name} belum punya entri yang terbit.`}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Judul</TableHead>
                  <TableHead className="hidden md:table-cell">Slug</TableHead>
                  <TableHead className="hidden sm:table-cell">Status</TableHead>
                  <TableHead className="hidden text-right lg:table-cell">Diperbarui</TableHead>
                  {manage && <TableHead className="w-24 text-right">Aksi</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry, i) => {
                  const id = str(entry.id)
                  const title = entryTitle(entry)
                  const st = str(entry.status)
                  return (
                    <TableRow key={id || i}>
                      <TableCell className="max-w-[24rem] truncate font-medium">
                        {manage && id ? (
                          <Link href={toRoute(`${base}/${id}`)} className="hover:underline">
                            {title}
                          </Link>
                        ) : (
                          title
                        )}
                      </TableCell>
                      <TableCell className="hidden max-w-[16rem] truncate text-muted-foreground md:table-cell">{str(entry.slug) || "–"}</TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {st ? <Badge variant={st === "PUBLISHED" ? "secondary" : "outline"}>{STATUS_LABEL[st] ?? st.toLowerCase()}</Badge> : "–"}
                      </TableCell>
                      <TableCell className="hidden text-right text-muted-foreground lg:table-cell">{formatDate(entry.updatedAt) || "–"}</TableCell>
                      {manage && (
                        <TableCell className="text-right">
                          {id && (
                            <div className="flex justify-end gap-1">
                              <Button asChild variant="ghost" size="icon" aria-label={`Edit ${title}`}>
                                <Link href={toRoute(`${base}/${id}`)}>
                                  <Pencil />
                                </Link>
                              </Button>
                              <DeleteEntryButton action={deleteEntry.bind(null, collection.slug, id)} title={title} compact />
                            </div>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
        {totalPages > 1 && (
          <CardFooter className="justify-end gap-2">
            {page > 1 ? (
              <Button asChild variant="outline" size="sm">
                <Link href={href({ p: page - 1 })}>
                  <ChevronLeft />
                  Sebelumnya
                </Link>
              </Button>
            ) : (
              <Button variant="outline" size="sm" disabled>
                <ChevronLeft />
                Sebelumnya
              </Button>
            )}
            {page < totalPages ? (
              <Button asChild variant="outline" size="sm">
                <Link href={href({ p: page + 1 })}>
                  Berikutnya
                  <ChevronRight />
                </Link>
              </Button>
            ) : (
              <Button variant="outline" size="sm" disabled>
                Berikutnya
                <ChevronRight />
              </Button>
            )}
          </CardFooter>
        )}
      </Card>
    </>
  )
}
