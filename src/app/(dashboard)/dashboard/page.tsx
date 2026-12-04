import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Database, ExternalLink, Layers } from "lucide-react"
import { requireMember } from "@/lib/auth/session"
import { listCollections } from "@/lib/sacms/collections"
import { readEnv } from "@/lib/env"
import { toRoute } from "@/lib/route"
import { PageHeader } from "@/components/dashboard/page-header"
import { EmptyState, ErrorState } from "@/components/sacms/state"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = { title: "Dasbor", robots: { index: false } }

export default async function DashboardPage() {
  const member = await requireMember("/dashboard")
  const collections = await listCollections()
  const env = readEnv()
  const cmsUrl = env.ok ? env.env.baseUrl : ""
  const total = collections.status === "ok" ? collections.data.reduce((n, c) => n + c.total, 0) : 0

  return (
    <>
      <PageHeader title={`Halo, ${member.name || member.email}`} description="Koleksi konten di workspace SaCMS situs ini.">
        <Button asChild variant="outline">
          <Link href="/" target="_blank" rel="noopener">
            <ExternalLink />
            Lihat situs
          </Link>
        </Button>
        {cmsUrl && (
          <Button asChild>
            <a href={cmsUrl} target="_blank" rel="noopener noreferrer">
              Buka SaCMS
              <ArrowRight />
            </a>
          </Button>
        )}
      </PageHeader>

      {collections.status === "error" && <ErrorState message={collections.message} />}
      {collections.status === "empty" && (
        <EmptyState
          title="Belum ada koleksi"
          description="Workspace ini belum punya Content Type. Buat koleksi di SaCMS; koleksi itu otomatis tampil di sini."
        />
      )}

      {collections.status === "ok" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { title: "Koleksi", value: collections.data.length, Icon: Layers },
              { title: "Entri (terbit dan draf)", value: total, Icon: Database },
            ].map(({ title, value, Icon }) => (
              <Card key={title}>
                <CardHeader className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <CardTitle className="text-2xl font-semibold tabular-nums">{value}</CardTitle>
                    <CardDescription>{title}</CardDescription>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {collections.data.map((c) => (
              <Card key={c.slug} className="gap-4">
                <CardHeader>
                  <CardTitle>{c.name}</CardTitle>
                  <CardDescription>
                    <code className="text-xs">{c.slug}</code> · {c.total} entri
                  </CardDescription>
                </CardHeader>
                <CardFooter>
                  <Button asChild variant="outline" size="sm">
                    <Link href={toRoute(`/dashboard/koleksi/${c.slug}`)}>
                      Lihat entri
                      <ArrowRight />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </>
      )}
    </>
  )
}
