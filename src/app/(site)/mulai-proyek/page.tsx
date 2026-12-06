import type { Metadata } from "next"
import { listServices } from "@/lib/agency/api"
import { canSubmit } from "@/lib/agency/inbox"
import { BUDGET, TIMELINE } from "@/lib/agency/format"
import { str } from "@/components/sacms/blocks/shared"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Card, CardContent } from "@/components/ui/card"
import { BriefForm } from "@/components/agency/brief-form"
import { PageHeader } from "@/components/agency/ui"

// /mulai-proyek: a project brief, saved as a DRAFT entry in
// `permintaan-proyek` (never public).

export const metadata: Metadata = {
  title: "Mulai Proyek",
  description: "Kirim brief proyek Anda. Kami membalas dalam dua hari kerja dengan pertanyaan lanjutan atau usulan langkah pertama.",
  alternates: { canonical: "/mulai-proyek" },
}

const FLOW = [
  ["Brief diterima", "Anda mendapat kode brief. Kami membaca dan mencatat pertanyaan."],
  ["Panggilan perkenalan", "30 menit lewat telepon, video, atau bertemu di studio Nabire atau Timika."],
  ["Usulan dan anggaran", "Ruang lingkup, jadwal, dan biaya tertulis, tanpa biaya tersembunyi."],
  ["Mulai bekerja", "Lokakarya pertama bersama tim Anda, lalu laporan rutin setiap pekan."],
] as const

type Props = { searchParams: Promise<{ layanan?: string }> }

export default async function BriefPage({ searchParams }: Props) {
  const sp = await searchParams
  const services = await listServices()
  const options = services.status === "ok" ? services.items.map((s) => ({ value: str(s.slug), label: str(s.title) })).filter((o) => o.value && o.label) : []
  const initial = options.some((o) => o.value === sp.layanan) ? String(sp.layanan) : ""
  return (
    <div className="flex flex-col gap-8">
      <PageHeader eyebrow="Mulai proyek" title="Ceritakan apa yang ingin Anda bangun" description="Tidak perlu dokumen rapi. Beberapa kalimat tentang tujuan dan audiens Anda sudah cukup untuk memulai." />
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <Card><CardContent>
          {canSubmit() ? <BriefForm services={options} budgets={BUDGET} timelines={TIMELINE} initialService={initial} /> : (
            <Alert><AlertTitle>Formulir belum aktif</AlertTitle><AlertDescription>Hubungi kami langsung lewat email atau WhatsApp yang tercantum di bagian bawah halaman.</AlertDescription></Alert>
          )}
        </CardContent></Card>
        <aside className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">Setelah brief terkirim</h2>
          <ol className="flex flex-col gap-4">
            {FLOW.map(([t, d], i) => (
              <li key={t} className="flex gap-3 text-sm">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground" aria-hidden>{i + 1}</span>
                <span className="pt-1"><strong className="font-semibold">{t}.</strong> {d}</span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  )
}
