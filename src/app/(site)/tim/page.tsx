import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { listTeam } from "@/lib/agency/api"
import { str } from "@/components/sacms/blocks/shared"
import { Button } from "@/components/ui/button"
import { EmptyState, ErrorState } from "@/components/sacms/state"
import { TeamCard } from "@/components/agency/cards"
import { PageHeader } from "@/components/agency/ui"

export const metadata: Metadata = {
  title: "Tim",
  description: "Orang-orang di balik studio: desainer, penulis, pengembang, dan kru produksi dari Nabire dan Timika.",
  alternates: { canonical: "/tim" },
}

export default async function TeamPage() {
  const res = await listTeam()
  return (
    <div className="flex flex-col gap-10">
      <PageHeader eyebrow="Tim" title="Dibangun oleh orang Papua Tengah, untuk Papua Tengah" description="Kami bekerja dari dua studio, Nabire dan Timika, dan turun langsung ke lokasi klien." />
      {res.status === "error" && <ErrorState message={res.message} />}
      {res.status === "empty" && <EmptyState title="Belum ada anggota tim" description="Profil tim yang sudah terbit akan tampil di sini." />}
      {res.status === "ok" && (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {res.items.map((m, i) => <li key={str(m.id) || i}><TeamCard member={m} headingLevel="h2" /></li>)}
        </ul>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-8">
        <p className="text-lg">Ingin bergabung dengan tim?</p>
        <Button asChild variant="outline"><Link href="/lowongan">Lihat lowongan<ArrowRight aria-hidden /></Link></Button>
      </div>
    </div>
  )
}
