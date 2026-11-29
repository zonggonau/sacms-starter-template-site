// What a Server Action used with useActionState returns. Shared by server
// actions and client forms, so it must not import anything server-only.
export type FormState =
  | { status: "idle" }
  | { status: "success"; message: string; values?: Record<string, string> }
  | { status: "error"; message: string; fieldErrors?: Record<string, string>; values?: Record<string, string> }

export const IDLE: FormState = { status: "idle" }

/** Form values as plain strings, to send back so a failed form keeps its input. */
export function formValues(formData: FormData, names: string[]): Record<string, string> {
  const out: Record<string, string> = {}
  for (const name of names) {
    const value = formData.get(name)
    out[name] = typeof value === "string" ? value : ""
  }
  return out
}
