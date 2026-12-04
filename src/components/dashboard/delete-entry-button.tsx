"use client"

import { useState, useTransition } from "react"
import { Trash2 } from "lucide-react"
import type { FormState } from "@/lib/form-state"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Spinner } from "@/components/ui/spinner"

/** Delete with a confirmation dialog. `action` is deleteEntry bound to the collection and entry. */
export function DeleteEntryButton({ action, title, compact = false }: { action: () => Promise<FormState>; title: string; compact?: boolean }) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState("")
  const run = () =>
    startTransition(async () => {
      // On success the action redirects; it only returns on failure.
      const result = await action()
      if (result.status === "error") setError(result.message)
    })

  return (
    <AlertDialog onOpenChange={() => setError("")}>
      <AlertDialogTrigger asChild>
        {compact ? (
          <Button variant="ghost" size="icon" aria-label={`Hapus ${title}`}>
            <Trash2 />
          </Button>
        ) : (
          <Button variant="outline" className="text-destructive">
            <Trash2 />
            Hapus
          </Button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus entri ini?</AlertDialogTitle>
          <AlertDialogDescription>
            “{title}” akan dihapus dari SaCMS. Tindakan ini tidak bisa dibatalkan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Batal</AlertDialogCancel>
          <Button variant="destructive" onClick={run} disabled={pending}>
            {pending && <Spinner />}
            {pending ? "Menghapus…" : "Hapus"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
