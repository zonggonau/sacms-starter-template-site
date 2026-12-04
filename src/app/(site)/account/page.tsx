import { permanentRedirect } from "next/navigation"

// The member area moved to /dashboard. Old links and bookmarks land on the
// account page there.
export default function AccountPage() {
  permanentRedirect("/dashboard/akun")
}
