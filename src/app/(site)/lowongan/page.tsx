import type { Metadata } from "next"
import { listJobs, siteTimeZone } from "@/lib/agency/api"
import { isOpen } from "@/lib/agency/format"
import { str } from "@/components/sacms/blocks/shared"
import { EmptyState, ErrorState } from "@/components/sacms/state"
import { JobRow } from "@/components/agency/cards"
import { PageHeader } from "@/components/agency/ui"

export const metadata: Metadata = {
  title: "Lowongan",
  description: "Lowongan kerja dan magang di studio kami di Nabire dan Timika.",
  alternates: { canonical: "/lowongan" },
}

export default async function JobsPage() {
  const res = await listJobs()
  const tz = siteTimeZone()
  const now = new Date()
  const open = res.status === "ok" ? res.items.filter((j) => isOpen(j, now, tz)) : []
  const closed = res.status === "ok" ? res.items.filter((j) => !isOpen(j, now, tz)) : []
  return (
    <div className="flex flex-col gap-10">
      <PageHeader eyebrow="Karier" title="Tumbuh bersama studio dari Papua Tengah" description="Kami mencari orang yang penasaran, teliti, dan ingin karyanya berguna bagi kampung halamannya. Lulusan baru sangat dianjurkan melamar." />
      {res.status === "error" && <ErrorState message={res.message} />}
      {(res.status === "empty" || (res.status === "ok" && open.length === 0)) && <EmptyState title="Belum ada lowongan yang dibuka" description="Lowongan baru akan diumumkan di halaman ini dan di media sosial kami." />}
      {open.length > 0 && <ul className="flex flex-col gap-3">{open.map((j, i) => <JobRow key={str(j.id) || i} job={j} timeZone={tz} headingLevel="h2" />)}</ul>}
      {closed.length > 0 && (
        <section className="flex flex-col gap-4" aria-labelledby="ditutup">
          <h2 id="ditutup" className="text-lg font-semibold text-muted-foreground">Sudah ditutup</h2>
          <ul className="flex flex-col gap-3 opacity-80">{closed.map((j, i) => <JobRow key={str(j.id) || i} job={j} timeZone={tz} />)}</ul>
        </section>
      )}
    </div>
  )
}
