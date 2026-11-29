import Link from "next/link"
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { safeNextPath } from "@/lib/auth/shared"
import { getMember } from "@/lib/auth/session"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LoginForm } from "./login-form"
import { toRoute } from "@/lib/route"

export const metadata: Metadata = { title: "Masuk", robots: { index: false } }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next: nextParam } = await searchParams
  const next = safeNextPath(nextParam)

  // Already signed in: go straight on.
  const state = await getMember()
  if (state.status === "signed-in") redirect(toRoute(next))

  return (
    <Card className="mx-auto max-w-sm">
      <CardHeader>
        <CardTitle>Masuk</CardTitle>
        <CardDescription>Gunakan akun member workspace SaCMS ini.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <LoginForm next={next} />
        <p className="text-sm text-muted-foreground">
          Belum punya akun? <Link href="/register" className="text-foreground underline underline-offset-4">Daftar</Link>
        </p>
      </CardContent>
    </Card>
  )
}
