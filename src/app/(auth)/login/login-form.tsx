"use client"

import { useActionState } from "react"
import { login } from "../actions"
import { IDLE } from "@/lib/form-state"
import { Input } from "@/components/ui/input"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { FieldError, FormAlert, SubmitButton, valueOf } from "@/components/forms/form-parts"

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(login, IDLE)
  const invalid = (name: string) => state.status === "error" && !!state.fieldErrors?.[name]
  return (
    <form action={action} noValidate>
      <input type="hidden" name="next" value={next} />
      <FieldGroup className="gap-5">
        <FormAlert state={state} />
        <Field data-invalid={invalid("email") || undefined}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={valueOf(state, "email", "")}
            aria-invalid={invalid("email")} aria-describedby="email-error" />
          <FieldError state={state} name="email" />
        </Field>
        <Field data-invalid={invalid("password") || undefined}>
          <FieldLabel htmlFor="password">Kata sandi</FieldLabel>
          <Input id="password" name="password" type="password" autoComplete="current-password" required
            aria-invalid={invalid("password")} aria-describedby="password-error" />
          <FieldError state={state} name="password" />
        </Field>
        <Field>
          <SubmitButton pendingText="Masuk…">Masuk</SubmitButton>
        </Field>
      </FieldGroup>
    </form>
  )
}
