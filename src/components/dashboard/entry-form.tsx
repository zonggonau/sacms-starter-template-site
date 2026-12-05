"use client"

import { useActionState } from "react"
import Link from "next/link"
import type { Route } from "next"
import { IDLE, type FormState } from "@/lib/form-state"
import type { FieldDef } from "@/lib/sacms/collections"
import { FieldError, FormAlert, SubmitButton, valueOf } from "@/components/forms/form-parts"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"

const STATUS_LABEL: Record<string, string> = { DRAFT: "Draf", PUBLISHED: "Terbit" }

/**
 * Create/edit form for one entry of any collection. The fields come from the
 * collection's OpenAPI input schema (lib/sacms/collections.ts), so a field
 * added in SaCMS appears here without a code change. `initial` holds the
 * saved values as strings.
 */
export function EntryForm({
  action,
  fields,
  initial = {},
  status,
  cancelHref,
  submitLabel,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>
  fields: FieldDef[]
  initial?: Record<string, string>
  status?: string
  cancelHref: Route
  submitLabel: string
}) {
  const [state, formAction] = useActionState(action, IDLE)
  const invalid = (name: string) => (state.status === "error" && !!state.fieldErrors?.[name]) || undefined
  // A status the form cannot set (IN_REVIEW, ARCHIVED…) is kept unless changed.
  const statusOptions = status && !(status in STATUS_LABEL) ? [status, ...Object.keys(STATUS_LABEL)] : Object.keys(STATUS_LABEL)

  return (
    <form action={formAction} noValidate className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Isi entri</CardTitle>
          <CardDescription>Field mengikuti skema koleksi di SaCMS.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className="gap-5">
            <FormAlert state={state} />
            {fields.length === 0 && <p className="text-sm text-muted-foreground">Koleksi ini tidak punya field yang bisa diisi dari sini.</p>}
            {fields.map((f) => {
              const id = `field-${f.name}`
              const value = valueOf(state, f.name, initial[f.name])
              const label = (
                <FieldLabel htmlFor={id}>
                  {f.label}
                  {f.required && <span className="text-destructive" aria-hidden>*</span>}
                </FieldLabel>
              )
              const describedBy = invalid(f.name) ? `${f.name}-error` : undefined
              if (f.kind === "boolean") {
                return (
                  <Field key={f.name} orientation="horizontal">
                    <Switch id={id} name={f.name} defaultChecked={value === "true" || value === "on"} />
                    {label}
                  </Field>
                )
              }
              if (f.kind === "relation") {
                const selected = value.split(",").filter(Boolean)
                // A saved id outside the list keeps its checkbox, so saving does not drop it.
                const known = f.choices ?? []
                const choices = [...known, ...selected.filter((v) => !known.some((c) => c.value === v)).map((v) => ({ value: v, label: v }))]
                return (
                  <FieldSet key={f.name} data-invalid={invalid(f.name)}>
                    <FieldLegend variant="label">{f.label}</FieldLegend>
                    {choices.length === 0 && <FieldDescription>Belum ada entri untuk dipilih.</FieldDescription>}
                    <div className="grid gap-3 sm:grid-cols-2">
                      {choices.map((c) => (
                        <Field key={c.value} orientation="horizontal">
                          <Checkbox id={`${id}-${c.value}`} name={f.name} value={c.value} defaultChecked={selected.includes(c.value)} />
                          <FieldLabel htmlFor={`${id}-${c.value}`} className="font-normal">
                            {c.label}
                          </FieldLabel>
                        </Field>
                      ))}
                    </div>
                    <FieldError state={state} name={f.name} />
                  </FieldSet>
                )
              }
              return (
                <Field key={f.name} data-invalid={invalid(f.name)}>
                  {label}
                  {f.kind === "textarea" ? (
                    <>
                      <Textarea id={id} name={f.name} rows={/<[a-z][\s\S]*>/i.test(value) ? 12 : 5} defaultValue={value} aria-invalid={invalid(f.name)} aria-describedby={describedBy} className={/<[a-z][\s\S]*>/i.test(value) ? "font-mono text-sm" : undefined} />
                      {/<[a-z][\s\S]*>/i.test(value) && <FieldDescription>Isi field ini berupa HTML dan tampil di situs lewat sanitizer.</FieldDescription>}
                    </>
                  ) : f.kind === "select" ? (
                    <Select name={f.name} defaultValue={value || undefined}>
                      <SelectTrigger id={id} aria-invalid={invalid(f.name)} className="w-full">
                        <SelectValue placeholder={`Pilih ${f.label.toLowerCase()}`} />
                      </SelectTrigger>
                      <SelectContent>
                        {f.options?.map((o) => (
                          <SelectItem key={o} value={o}>
                            {o}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      id={id}
                      name={f.name}
                      type={f.kind === "integer" || f.kind === "number" ? "number" : f.kind === "date" ? "date" : f.kind === "datetime" ? "datetime-local" : "text"}
                      step={f.kind === "number" ? "any" : undefined}
                      required={f.required}
                      defaultValue={value}
                      aria-invalid={invalid(f.name)}
                      aria-describedby={describedBy}
                    />
                  )}
                  {f.name === "slug" && <FieldDescription>Kosongkan untuk dibuat otomatis dari judul.</FieldDescription>}
                  {f.kind === "datetime" && <FieldDescription>Waktu dalam UTC.</FieldDescription>}
                  <FieldError state={state} name={f.name} />
                </Field>
              )
            })}
          </FieldGroup>
        </CardContent>
      </Card>

      <Card className="h-fit lg:sticky lg:top-20">
        <CardHeader>
          <CardTitle>Publikasi</CardTitle>
          <CardDescription>Draf tidak tampil di situs.</CardDescription>
        </CardHeader>
        <CardContent>
          <Field>
            <FieldLabel htmlFor="entry-status">Status</FieldLabel>
            <Select name="status" defaultValue={status ?? "DRAFT"}>
              <SelectTrigger id="entry-status" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((s) => (
                  <SelectItem key={s} value={s}>
                    {STATUS_LABEL[s] ?? s.toLowerCase()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2">
          <SubmitButton>{submitLabel}</SubmitButton>
          <Button asChild variant="outline">
            <Link href={cancelHref}>Batal</Link>
          </Button>
        </CardFooter>
      </Card>
    </form>
  )
}
