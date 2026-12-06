"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { submitProjectRequest } from "@/app/_actions/agency"
import { IDLE, type FormState } from "@/lib/form-state"
import type { Option } from "@/lib/agency/format"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { FieldError, FormAlert, SubmitButton, valueOf } from "@/components/forms/form-parts"

// Project brief form. Labels are always visible, errors are tied to their
// field with aria-describedby, and the result is announced (FormAlert). The
// server action in app/_actions/agency.ts re-checks every value.

function Select({ id, options, state, placeholder, required, invalid }: { id: string; options: Option[]; state: FormState; placeholder: string; required?: boolean; invalid: boolean }) {
  return (
    <div className="[&_[data-slot=native-select-wrapper]]:w-full">
      <NativeSelect id={id} name={id} required={required} defaultValue={valueOf(state, id, "")} aria-invalid={invalid} aria-describedby={`${id}-error`}>
        <NativeSelectOption value="">{placeholder}</NativeSelectOption>
        {options.map((o) => <NativeSelectOption key={o.value} value={o.value}>{o.label}</NativeSelectOption>)}
      </NativeSelect>
    </div>
  )
}

export function BriefForm({ services, budgets, timelines, initialService = "" }: { services: Option[]; budgets: Option[]; timelines: Option[]; initialService?: string }) {
  const [state, action] = useActionState(submitProjectRequest, IDLE)
  const [started] = useState(() => Date.now())
  if (state.status === "success") return <FormAlert state={state} />
  const invalid = (name: string) => state.status === "error" && !!state.fieldErrors?.[name]
  const text = (name: string, label: string, props: React.ComponentProps<typeof Input> = {}, optional = false) => (
    <Field data-invalid={invalid(name) || undefined}>
      <FieldLabel htmlFor={name}>{label}{optional && <span className="font-normal text-muted-foreground"> (opsional)</span>}</FieldLabel>
      <Input id={name} name={name} defaultValue={valueOf(state, name, "")} aria-invalid={invalid(name)} aria-describedby={`${name}-error`} {...props} />
      <FieldError state={state} name={name} />
    </Field>
  )
  return (
    <form action={action} noValidate className="relative">
      <input type="hidden" name="started" value={started} />
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <FieldGroup className="gap-6">
        <FormAlert state={state} />
        <FieldSet>
          <FieldLegend>Tentang Anda</FieldLegend>
          <FieldDescription>Data kontak hanya dibaca tim kami dan tidak ditampilkan di situs.</FieldDescription>
          <FieldGroup className="gap-5 md:grid md:grid-cols-2">
            {text("name", "Nama lengkap", { autoComplete: "name", required: true })}
            {text("organization", "Instansi atau usaha", { autoComplete: "organization" }, true)}
            {text("email", "Email", { type: "email", autoComplete: "email", required: true })}
            {text("phone", "Nomor HP/WhatsApp", { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "08xx xxxx xxxx" }, true)}
          </FieldGroup>
        </FieldSet>
        <FieldSet>
          <FieldLegend>Tentang proyek</FieldLegend>
          <FieldGroup className="gap-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field data-invalid={invalid("service") || undefined}>
                <FieldLabel htmlFor="service">Layanan yang dibutuhkan <span className="font-normal text-muted-foreground">(opsional)</span></FieldLabel>
                <div className="[&_[data-slot=native-select-wrapper]]:w-full">
                  <NativeSelect id="service" name="service" defaultValue={valueOf(state, "service", initialService)} aria-invalid={invalid("service")} aria-describedby="service-error">
                    <NativeSelectOption value="">Belum yakin, mohon saran</NativeSelectOption>
                    {services.map((o) => <NativeSelectOption key={o.value} value={o.value}>{o.label}</NativeSelectOption>)}
                  </NativeSelect>
                </div>
                <FieldError state={state} name="service" />
              </Field>
              {text("location", "Lokasi proyek", { placeholder: "Misalnya Nabire, Timika, Enarotali" }, true)}
              <Field data-invalid={invalid("budget") || undefined}>
                <FieldLabel htmlFor="budget">Perkiraan anggaran</FieldLabel>
                <Select id="budget" options={budgets} state={state} placeholder="Pilih anggaran" required invalid={invalid("budget")} />
                <FieldError state={state} name="budget" />
              </Field>
              <Field data-invalid={invalid("timeline") || undefined}>
                <FieldLabel htmlFor="timeline">Kapan ingin mulai</FieldLabel>
                <Select id="timeline" options={timelines} state={state} placeholder="Pilih waktu" required invalid={invalid("timeline")} />
                <FieldError state={state} name="timeline" />
              </Field>
            </div>
            <Field data-invalid={invalid("message") || undefined}>
              <FieldLabel htmlFor="message">Ceritakan kebutuhan Anda</FieldLabel>
              <FieldDescription id="message-hint">Apa tujuannya, siapa audiensnya, dan apa yang sudah ada sekarang.</FieldDescription>
              <Textarea id="message" name="message" rows={6} required maxLength={3000} defaultValue={valueOf(state, "message", "")} aria-invalid={invalid("message")} aria-describedby="message-hint message-error" />
              <FieldError state={state} name="message" />
            </Field>
          </FieldGroup>
        </FieldSet>
        <Field data-invalid={invalid("consent") || undefined}>
          <div className="flex items-start gap-3">
            <input id="consent" name="consent" type="checkbox" value="ya" required defaultChecked={valueOf(state, "consent", "") === "ya"} aria-invalid={invalid("consent")} aria-describedby="consent-error" className="mt-1 size-4 shrink-0 accent-primary" />
            <label htmlFor="consent" className="text-sm leading-relaxed">
              Saya setuju data saya dipakai untuk menindaklanjuti brief ini sesuai <Link href="/kebijakan-privasi" className="text-primary underline underline-offset-4">Kebijakan Privasi</Link>.
            </label>
          </div>
          <FieldError state={state} name="consent" />
        </Field>
        <Field>
          <div><SubmitButton pendingText="Mengirim…">Kirim brief</SubmitButton></div>
        </Field>
      </FieldGroup>
    </form>
  )
}
