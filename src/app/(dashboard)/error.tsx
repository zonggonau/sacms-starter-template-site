"use client"

import { ErrorView } from "@/components/site/error-view"

// Error boundary for this route group: keeps the group's own layout around it.
export default function Error(props: { error: unknown; retry: () => void }) {
  return <ErrorView {...props} />
}
