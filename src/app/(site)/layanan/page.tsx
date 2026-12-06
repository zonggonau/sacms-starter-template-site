import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { listServices } from "@/lib/agency/api"
import { str } from "@/components/sacms/blocks/shared"
import { Button } from "@/components/ui/button"
import { EmptyState, ErrorState } from "@/components/sacms/state"
import { ServiceCard } from "@/components/agency/cards"
import { PageHeader } from "@/components/agency/ui"

export const metadata: Metadata = {
  title: "Layanan",
  description: "Identitas merek, website, media sosial, foto dan video, serta pendampingan digital untuk usaha dan lembaga di Papua Tengah.",
  alternates: { canonical: "/layanan" },
}

export default async function ServicesPage() {
  const res = await listServices()
  return (
    <div className="flex flex-col gap-10">
      <PageHeader eyebrow="Layanan" title="Apa yang bisa kami kerjakan bersama Anda" description="Setiap layanan bisa diambil terpisah atau digabung dalam satu proyek. Harga di bawah adalah titik awal; kami kirim penawaran rinci setelah mendengar kebutuhan Anda." />
      {res.status === "error" && <ErrorState message={res.message} />}
      {res.status === "empty" && <EmptyState title="Belum ada layanan" description="Layanan yang sudah terbit akan tampil di sini." />}
      {res.status === "ok" && (
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {res.items.map((s, i) => <li key={str(s.id) || i}><ServiceCard service={s} index={i} headingLevel="h2" /></li>)}
        </ul>
      )}
      <div className="flex flex-col items-start gap-4 rounded-2xl bg-primary p-8 text-primary-foreground md:flex-row md:items-center md:justify-between md:p-10">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold md:text-3xl">Belum yakin layanan mana yang pas?</h2>
          <p className="text-primary-foreground/85">Ceritakan tujuan Anda. Kami bantu memilih langkah pertama yang paling masuk akal.</p>
        </div>
        <Button asChild size="lg" variant="secondary"><Link href="/mulai-proyek">Mulai proyek<ArrowRight aria-hidden /></Link></Button>
      </div>
    </div>
  )
}
