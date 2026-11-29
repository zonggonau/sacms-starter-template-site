import Link from "next/link"
import type { Metadata } from "next"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RegisterForm } from "./register-form"

export const metadata: Metadata = { title: "Daftar", robots: { index: false } }

export default function RegisterPage() {
  return (
    <Card className="mx-auto max-w-sm">
      <CardHeader>
        <CardTitle>Daftar</CardTitle>
        <CardDescription>
          Pendaftaran member harus diaktifkan di workspace SaCMS. Jika dinonaktifkan, SaCMS menolak permintaan ini.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <RegisterForm />
        <p className="text-sm text-muted-foreground">
          Sudah punya akun? <Link href="/login" className="text-foreground underline underline-offset-4">Masuk</Link>
        </p>
      </CardContent>
    </Card>
  )
}
