import Link from "next/link"
import { FileQuestion } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

/** The 404 message, shared by the site and the global not-found pages. */
export function NotFoundView() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FileQuestion />
        </EmptyMedia>
        <EmptyTitle>
          <h1>Halaman tidak ditemukan</h1>
        </EmptyTitle>
        <EmptyDescription>404 · Halaman ini tidak ada, atau kontennya belum dipublikasikan.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild variant="outline">
          <Link href="/">Kembali ke beranda</Link>
        </Button>
      </EmptyContent>
    </Empty>
  )
}
