import { redirect } from "next/navigation"
import { requireAuthFeature } from "@/lib/auth/feature"

// The member area moved to /dashboard. Old links and bookmarks land on the
// account page there.
export default async function AccountPage() {
  await requireAuthFeature()
  // Temporary: a cached permanent redirect would outlive the switch.
  redirect("/dashboard/akun")
}
