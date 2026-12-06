import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Briefcase, CalendarDays, Mail, MapPin } from "lucide-react"
import { getJob, siteTimeZone } from "@/lib/agency/api"
import { DIVISION, EMPLOYMENT, isOpen, labelOf, longDate } from "@/lib/agency/format"
import { str } from "@/components/sacms/blocks/shared"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { RichText } from "@/components/sacms/rich-text"
import { CmsText, hasText } from "@/components/sacms/cms-text"
import { ErrorState } from "@/components/sacms/state"
import { summaryOf } from "@/components/agency/cards"
import { Crumbs, Fact, JsonLd, PROSE } from "@/components/agency/ui"

type Props = { params: Promise<{ slug: string }> }

const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/
const EMPLOYMENT_LD: Record<string, string> = { "penuh-waktu": "FULL_TIME", kontrak: "CONTRACTOR", magang: "INTERN", lepas: "TEMPORARY" }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const res = await getJob(slug)
  if (res.status !== "ok") return {}
  const j = res.entry
  return { title: str(j.title), description: summaryOf(j, "summary", "content") || undefined, alternates: { canonical: `/lowongan/${slug}` } }
}

export default async function JobPage({ params }: Props) {
  const { slug } = await params
  const res = await getJob(slug)
  if (res.status === "error") return <ErrorState message={res.message} />
  if (res.status === "empty") notFound()
  const j = res.entry
  const tz = siteTimeZone()
  const open = isOpen(j, new Date(), tz)
  const email = EMAIL.test(str(j.apply_email)) ? str(j.apply_email) : ""
  const deadline = longDate(j.deadline, tz)
  return (
    <div className="flex flex-col gap-10">
      {open && <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "JobPosting",
        title: str(j.title),
        description: str(j.content) || summaryOf(j, "summary"),
        ...(str(j.deadline) ? { validThrough: str(j.deadline) } : {}),
        ...(EMPLOYMENT_LD[str(j.employment)] ? { employmentType: EMPLOYMENT_LD[str(j.employment)] } : {}),
        ...(str(j.location) ? { jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: str(j.location), addressRegion: "Papua Tengah", addressCountry: "ID" } } } : {}),
      }} />}
      <Crumbs trail={[{ href: "/lowongan", label: "Lowongan" }]} current={str(j.title)} />
      <header className="flex flex-col gap-4">
        <div className="flex gap-2">
          {labelOf(EMPLOYMENT, j.employment) && <Badge variant="outline">{labelOf(EMPLOYMENT, j.employment)}</Badge>}
          <Badge variant={open ? "default" : "secondary"}>{open ? "Dibuka" : "Ditutup"}</Badge>
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-balance md:text-5xl">{str(j.title)}</h1>
        {hasText(j.summary) && <p className="max-w-3xl text-pretty text-lg text-muted-foreground"><CmsText value={j.summary} /></p>}
        <dl className="grid gap-3 sm:grid-cols-3">
          {labelOf(DIVISION, j.division) && <Fact icon={<Briefcase />} label="Divisi">{labelOf(DIVISION, j.division)}</Fact>}
          {str(j.location) && <Fact icon={<MapPin />} label="Lokasi">{str(j.location)}</Fact>}
          {deadline && <Fact icon={<CalendarDays />} label="Batas lamaran">{deadline}</Fact>}
        </dl>
      </header>
      <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
        {str(j.content) ? <RichText html={str(j.content)} className={PROSE} /> : <div />}
        <aside className="flex flex-col gap-4">
          {open && email ? (
            <section className="flex flex-col gap-3 rounded-xl border bg-card p-6 text-card-foreground">
              <h2 className="text-lg font-semibold">Cara melamar</h2>
              <p className="text-sm text-muted-foreground">Kirim CV dan portofolio ke email berikut dengan subjek &ldquo;{str(j.title)}&rdquo;.</p>
              <Button asChild><a href={`mailto:${email}?subject=${encodeURIComponent(`Lamaran: ${str(j.title)}`)}`}><Mail aria-hidden />{email}</a></Button>
            </section>
          ) : !open ? (
            <Alert><AlertTitle>Lowongan sudah ditutup</AlertTitle><AlertDescription>Terima kasih atas minat Anda. Pantau halaman lowongan untuk kesempatan berikutnya.</AlertDescription></Alert>
          ) : null}
        </aside>
      </div>
    </div>
  )
}
