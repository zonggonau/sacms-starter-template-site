import type { Metadata } from "next"
import { logout } from "@/app/(auth)/actions"
import { requireMember } from "@/lib/auth/session"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { SubmitButton } from "@/components/forms/form-parts"

export const metadata: Metadata = { title: "Akun", robots: { index: false } }

function initials(text: string): string {
  const parts = text.split(/[\s@._-]+/).filter(Boolean)
  return parts.slice(0, 2).map((part) => part[0]!.toUpperCase()).join("") || "?"
}

export default async function AccountPage() {
  const member = await requireMember("/account")

  return (
    <Card className="mx-auto max-w-xl">
      <CardHeader className="flex flex-row items-center gap-4">
        <Avatar className="size-12">
          <AvatarFallback>{initials(member.name || member.email)}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-1">
          <CardTitle>{member.name || member.email}</CardTitle>
          <CardDescription>{member.email}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Badge variant="secondary">Peran: {member.role}</Badge>
        <Badge variant="secondary">Status: {member.status}</Badge>
      </CardContent>
      <Separator />
      <CardFooter>
        <form action={logout}>
          <SubmitButton variant="outline" pendingText="Keluar…">Keluar</SubmitButton>
        </form>
      </CardFooter>
    </Card>
  )
}
