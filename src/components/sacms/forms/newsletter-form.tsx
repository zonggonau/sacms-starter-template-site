"use client"

import { useActionState } from "react"
import { subscribeNewsletter } from "@/app/_actions/forms"
import { IDLE } from "@/lib/form-state"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel } from "@/components/ui/field"
import { FieldError, FormAlert, SubmitButton, valueOf } from "@/components/forms/form-parts"

/** The "newsletter-section" form, posted to subscribeNewsletter. */
export function NewsletterForm({ id, emailLabel, buttonLabel, successMessage }: {
  id: string
  emailLabel: string
  buttonLabel: string
  successMessage: string
}) {
  const [state, action] = useActionState(subscribeNewsletter, IDLE)
  if (state.status === "success") return <FormAlert state={state} />
  const invalid = state.status === "error" && !!state.fieldErrors?.email

  return (
    <form action={action} noValidate className="flex flex-col gap-3">
      <input type="hidden" name="success_message" value={successMessage} />
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {state.status === "error" && !state.fieldErrors && <FormAlert state={state} />}
      <Field data-invalid={invalid || undefined}>
        <FieldLabel htmlFor={`${id}-email`}>{emailLabel}</FieldLabel>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input id={`${id}-email`} name="email" type="email" autoComplete="email" required
            defaultValue={valueOf(state, "email", "")} aria-invalid={invalid} aria-describedby="email-error" />
          <SubmitButton pendingText="Mendaftar…">{buttonLabel}</SubmitButton>
        </div>
        <FieldError state={state} name="email" />
      </Field>
    </form>
  )
}
