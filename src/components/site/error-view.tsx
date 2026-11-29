"use client"

import { useEffect } from "react"
import { AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

/** Shown by error.tsx in each route group. Content reads do not throw (they
 * return an "error" status); this catches the rest, e.g. a failed session check. */
export function ErrorView({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const digest = error && typeof error === "object" && "digest" in error ? String(error.digest) : null
  return (
    <Empty role="alert">
      <EmptyHeader>
        <EmptyMedia variant="icon" className="text-destructive">
          <AlertTriangle />
        </EmptyMedia>
        <EmptyTitle>
          <h1>Terjadi kesalahan</h1>
        </EmptyTitle>
        <EmptyDescription>Halaman ini tidak bisa ditampilkan.{digest ? ` Kode: ${digest}` : ""}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={() => retry()}>Coba lagi</Button>
      </EmptyContent>
    </Empty>
  )
}
