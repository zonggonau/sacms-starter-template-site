import type { Metadata } from "next"
import { logout } from "@/app/(auth)/actions"
import { requireMember } from "@/lib/auth/session"
import { initials } from "@/lib/initials"
import { formatDate } from "@/components/sacms/blocks/shared"
import { PageHeader } from "@/components/dashboard/page-header"
import { SubmitButton } from "@/components/forms/form-parts"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

export const metadata: Metadata = { title: "Akun · Dasbor", robots: { index: false } }

export default async function DashboardAccount() {
  const member = await requireMember("/dashboard/akun")
  const display = member.name || member.email
  const rows = [
    { label: "Nama", value: member.name || "–" },
    { label: "Email", value: member.email },
    { label: "Peran", value: member.role },
    { label: "Status", value: member.status },
    { label: "Bergabung", value: formatDate(member.createdAt) || "–" },
    { label: "Login terakhir", value: formatDate(member.lastLoginAt, { time: true }) || "–" },
  ]

  return (
    <>
      <PageHeader title="Akun" description="Data akun member Anda dari SaCMS Members." />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader className="flex flex-col items-center gap-3 text-center">
            <Avatar className="size-20 text-2xl">
              <AvatarFallback>{initials(display)}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1">
              <CardTitle className="text-lg">{display}</CardTitle>
              {member.name && <CardDescription>{member.email}</CardDescription>}
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Badge variant="secondary" className="capitalize">{member.role}</Badge>
              <Badge variant="outline" className="capitalize">{member.status}</Badge>
            </div>
          </CardHeader>
          <Separator />
          <CardFooter className="justify-center">
            <form action={logout}>
              <SubmitButton variant="outline" pendingText="Keluar…">Keluar</SubmitButton>
            </form>
          </CardFooter>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Detail akun</CardTitle>
            <CardDescription>Data ini dikelola di SaCMS Members.</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="divide-y">
              {rows.map((row) => (
                <div key={row.label} className="grid grid-cols-3 gap-4 py-3 text-sm">
                  <dt className="text-muted-foreground">{row.label}</dt>
                  <dd className="col-span-2 break-words">{row.value}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
