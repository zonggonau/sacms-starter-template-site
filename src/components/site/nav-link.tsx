"use client"

import Link, { useLinkStatus } from "next/link"
import { cn } from "@/lib/utils"
import { toRoute } from "@/lib/route"

// A <Link> that shows inline feedback while its navigation is pending
// (Next.js useLinkStatus). Useful here because every page is rendered per
// request: on a slow connection the visitor sees that the click registered.

function PendingDot() {
  const { pending } = useLinkStatus()
  return (
    <span
      aria-hidden
      className={cn(
        "ml-1 inline-block size-1.5 rounded-full bg-current opacity-0 transition-opacity",
        pending && "animate-pulse opacity-70",
      )}
    />
  )
}

export function NavLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return (
    <Link href={toRoute(href)} className={cn("inline-flex items-center", className)}>
      {children}
      <PendingDot />
    </Link>
  )
}
