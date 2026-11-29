"use client"

import { useFormStatus } from "react-dom"
import { CheckCircle2, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { FieldError as UiFieldError } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import type { FormState } from "@/lib/form-state"

/** Submit button that disables itself while its form's action runs. */
export function SubmitButton({
  children,
  pendingText = "Menyimpan…",
  variant,
  name,
  value,
}: {
  children: React.ReactNode
  pendingText?: string
  variant?: "default" | "destructive" | "outline" | "secondary"
  name?: string
  value?: string
}) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant={variant} disabled={pending} aria-disabled={pending} name={name} value={value}>
      {pending && <Spinner />}
      {pending ? pendingText : children}
    </Button>
  )
}

/** The message a Server Action returned, announced to screen readers. */
export function FormAlert({ state }: { state: FormState }) {
  if (state.status === "idle") return null
  const isError = state.status === "error"
  return (
    <Alert
      variant={isError ? "destructive" : "default"}
      role={isError ? "alert" : "status"}
      className={isError ? undefined : "border-success-foreground/20 bg-success text-success-foreground [&>[data-slot=alert-description]]:text-success-foreground/90"}
    >
      {isError ? <AlertTriangle /> : <CheckCircle2 />}
      <AlertDescription>{state.message}</AlertDescription>
    </Alert>
  )
}

export function FieldError({ state, name }: { state: FormState; name: string }) {
  const message = state.status === "error" ? state.fieldErrors?.[name] : undefined
  if (!message) return null
  return <UiFieldError id={`${name}-error`}>{message}</UiFieldError>
}

/** The value a field should show: what was just submitted, else the saved value. */
export function valueOf(state: FormState, name: string, saved: string | undefined): string {
  if (state.status !== "idle" && state.values && name in state.values) return state.values[name]
  return saved ?? ""
}
