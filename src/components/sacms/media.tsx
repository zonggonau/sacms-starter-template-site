import { cn } from "@/lib/utils"

// Plain <img> on purpose: SaCMS media can come from any storage host, and
// next/image would need a remotePatterns entry for each one.
const POSITION = { center: "object-center", top: "object-top", bottom: "object-bottom", left: "object-left", right: "object-right" } as const

/** image-item → object_position: which part of a cropped photo stays in view. */
export function objectPosition(value: unknown): string | undefined {
  return typeof value === "string" && value in POSITION ? POSITION[value as keyof typeof POSITION] : undefined
}

export function MediaImage({ url, alt, className, position }: { url: string; alt: string; className?: string; position?: unknown }) {
  return <img data-slot="media" src={url} alt={alt} loading="lazy" className={cn("h-auto w-full rounded-xl object-cover", objectPosition(position), className)} />
}
