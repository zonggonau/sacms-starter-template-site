"use client"

import { useActionState } from "react"
import { register } from "../actions"
import { IDLE } from "@/lib/form-state"
import { Input } from "@/components/ui/input"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { FieldError, FormAlert, SubmitButton, valueOf } from "@/components/forms/form-parts"

const FIELDS = [
  { name: "name", label: "Nama", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "password", label: "Kata sandi (minimal 8 karakter)", type: "password", autoComplete: "new-password" },
  { name: "passwordConfirmation", label: "Ulangi kata sandi", type: "password", autoComplete: "new-password" },
] as const

export function RegisterForm() {
  const [state, action] = useActionState(register, IDLE)
  if (state.status === "success") return <FormAlert state={state} />
  const invalid = (name: string) => state.status === "error" && !!state.fieldErrors?.[name]

  return (
    <form action={action} noValidate>
      <FieldGroup className="gap-5">
        <FormAlert state={state} />
        {FIELDS.map((f) => (
          <Field key={f.name} data-invalid={invalid(f.name) || undefined}>
            <FieldLabel htmlFor={f.name}>{f.label}</FieldLabel>
            <Input id={f.name} name={f.name} type={f.type} autoComplete={f.autoComplete} required
              defaultValue={f.type === "password" ? undefined : valueOf(state, f.name, "")}
              aria-invalid={invalid(f.name)} aria-describedby={`${f.name}-error`} />
            <FieldError state={state} name={f.name} />
          </Field>
        ))}
        <Field>
          <SubmitButton pendingText="Mendaftar…">Daftar</SubmitButton>
        </Field>
      </FieldGroup>
    </form>
  )
}
