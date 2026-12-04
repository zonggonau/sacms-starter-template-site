import "server-only"
import type { MemberUser } from "@sacms/sdk"

// Who may create, edit and delete entries in the dashboard. Every member can
// sign in and see the published entries; managing them needs either an email
// listed in SACMS_ADMIN_EMAILS or a SaCMS Members role listed in
// SACMS_ADMIN_ROLES (default "admin"). Both are comma-separated.
//
// Local development only: when neither variable is set, every signed-in
// member may manage entries, so the CRUD can be tried right away. A
// production build never does this (anyone can register as a member).

function list(name: string): string[] {
  return (process.env[name] ?? "")
    .split(",")
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean)
}

/** True when neither SACMS_ADMIN_EMAILS nor SACMS_ADMIN_ROLES is set. */
export function adminListUnset(): boolean {
  return !process.env.SACMS_ADMIN_EMAILS?.trim() && process.env.SACMS_ADMIN_ROLES === undefined
}

/** Development without an admin list: every member manages (see above). */
export function devOpenAccess(): boolean {
  return process.env.NODE_ENV === "development" && adminListUnset()
}

export function canManage(member: Pick<MemberUser, "email" | "role">): boolean {
  if (devOpenAccess()) return true
  const emails = list("SACMS_ADMIN_EMAILS")
  const roles = process.env.SACMS_ADMIN_ROLES === undefined ? ["admin"] : list("SACMS_ADMIN_ROLES")
  return emails.includes(member.email.trim().toLowerCase()) || roles.includes(member.role.trim().toLowerCase())
}
