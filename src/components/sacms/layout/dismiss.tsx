"use client"

import { useState } from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"

/**
 * Wraps a dismissible bar. Closing it stores `name=value` in a cookie, so the
 * server leaves the bar out on the next request (no flash on reload).
 */
export function Dismissible({ cookie, value, label, children, className }: {
  cookie: string
  value: string
  label: string
  children: React.ReactNode
  className?: string
}) {
  const [hidden, setHidden] = useState(false)
  if (hidden) return null
  return (
    <div className={className}>
      {children}
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={label}
        className="shrink-0"
        onClick={() => {
          document.cookie = `${cookie}=${encodeURIComponent(value)}; path=/; max-age=2592000; samesite=lax`
          setHidden(true)
        }}
      >
        <X />
      </Button>
    </div>
  )
}
