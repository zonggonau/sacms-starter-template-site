"use client"

import { useActionState } from "react"
import { submitContact } from "@/app/_actions/forms"
import { IDLE } from "@/lib/form-state"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { FieldError, FormAlert, SubmitButton, valueOf } from "@/components/forms/form-parts"

export interface ContactCopy {
  name_label: string
  email_label: string
  message_label: string
  submit_label: string
  success_message: string
  error_message: string
}

/** The "contact-form-copy" fields of a form-section, posted to submitContact. */
export function ContactForm({ formKey, copy, id }: { formKey: string; copy: ContactCopy; id: string }) {
  const [state, action] = useActionState(submitContact, IDLE)
  if (state.status === "success") return <FormAlert state={state} />
  const invalid = (name: string) => state.status === "error" && !!state.fieldErrors?.[name]
  const f = (name: string) => `${id}-${name}`

  return (
    <form action={action} noValidate>
      <input type="hidden" name="form_key" value={formKey} />
      <input type="hidden" name="success_message" value={copy.success_message} />
      <input type="hidden" name="error_message" value={copy.error_message} />
      {/* Honeypot: hidden from people, filled by bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <FieldGroup className="gap-5">
        <FormAlert state={state} />
        <Field data-invalid={invalid("name") || undefined}>
          <FieldLabel htmlFor={f("name")}>{copy.name_label}</FieldLabel>
          <Input id={f("name")} name="name" autoComplete="name" required defaultValue={valueOf(state, "name", "")}
            aria-invalid={invalid("name")} aria-describedby="name-error" />
          <FieldError state={state} name="name" />
        </Field>
        <Field data-invalid={invalid("email") || undefined}>
          <FieldLabel htmlFor={f("email")}>{copy.email_label}</FieldLabel>
          <Input id={f("email")} name="email" type="email" autoComplete="email" required defaultValue={valueOf(state, "email", "")}
            aria-invalid={invalid("email")} aria-describedby="email-error" />
          <FieldError state={state} name="email" />
        </Field>
        <Field data-invalid={invalid("message") || undefined}>
          <FieldLabel htmlFor={f("message")}>{copy.message_label}</FieldLabel>
          <Textarea id={f("message")} name="message" rows={5} required defaultValue={valueOf(state, "message", "")}
            aria-invalid={invalid("message")} aria-describedby="message-error" />
          <FieldError state={state} name="message" />
        </Field>
        <Field>
          <SubmitButton pendingText="Mengirim…">{copy.submit_label}</SubmitButton>
        </Field>
      </FieldGroup>
    </form>
  )
}
