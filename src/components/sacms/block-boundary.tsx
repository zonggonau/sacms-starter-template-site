"use client"

import { catchError, type ErrorInfo } from "next/error"
import { AlertTriangle, RotateCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

// Error boundary around each homepage block (Next.js 16 `catchError`). When
// one block throws, for example on CMS data it did not expect, only that block
// shows this message; the rest of the page keeps working. `retry()` re-fetches
// and re-renders just this block. redirect() and notFound() still pass through.
function BlockError({ type }: { type: string }, { error, retry }: ErrorInfo) {
  const detail = process.env.NODE_ENV !== "production" && error instanceof Error ? error.message : null
  return (
    <Alert variant="destructive">
      <AlertTriangle />
      <AlertTitle>Bagian ini tidak bisa ditampilkan</AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-3">
        {detail && (
          <span>
            <code>{type}</code>: {detail}
          </span>
        )}
        <Button variant="outline" size="sm" onClick={() => retry()}>
          <RotateCw />
          Coba lagi
        </Button>
      </AlertDescription>
    </Alert>
  )
}

export const BlockBoundary = catchError(BlockError)
