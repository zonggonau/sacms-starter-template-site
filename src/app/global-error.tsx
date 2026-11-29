"use client"

import "./globals.css"
import { Button } from "@/components/ui/button"

// Replaces the root layout when the layout itself fails, so it brings its
// own <html> and <body>.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="id">
      <body className="flex min-h-screen items-center justify-center bg-background p-6 font-sans text-foreground">
        <title>Terjadi kesalahan</title>
        <div role="alert" className="space-y-3 text-center">
          <h1 className="text-xl font-semibold">Terjadi kesalahan</h1>
          <p className="text-sm text-muted-foreground">Situs tidak bisa dimuat saat ini.</p>
          <Button variant="outline" onClick={() => retry()}>Coba lagi</Button>
        </div>
      </body>
    </html>
  )
}
