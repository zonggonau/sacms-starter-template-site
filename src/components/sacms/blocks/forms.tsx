import { canSubmit, isFormKey, newsletterTarget } from "@/lib/sacms/forms"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Item, ItemContent, ItemDescription } from "@/components/ui/item"
import { ContactForm } from "@/components/sacms/forms/contact-form"
import { NewsletterForm } from "@/components/sacms/forms/newsletter-form"
import { LinkItem, SectionHeading, obj, str, type BlockProps } from "./shared"
import { CmsText, hasText } from "@/components/sacms/cms-text"

// Form blocks. As the SaCMS schema says, a renderer turns sending on only
// when the target exists: a contact form needs `form_key` (a Content Type
// slug) and a token that may create entries; the newsletter needs
// SACMS_NEWSLETTER_TYPE. Without that, visitors see nothing and developers
// get a hint.

function DevHint({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "production") return null
  return (
    <Item variant="outline" className="border-dashed text-muted-foreground">
      <ItemContent><ItemDescription>{children}</ItemDescription></ItemContent>
    </Item>
  )
}

export function FormSection({ data, id }: BlockProps) {
  const copy = obj(data.copy)
  const key = str(data.form_key)
  if (!isFormKey(key) || !canSubmit()) {
    return <DevHint>Formulir <code>form-section</code> belum aktif: isi <code>form_key</code> dengan slug Content Type penampung, dan set <code>SACMS_FORM_TOKEN</code> (token dengan izin tulis).</DevHint>
  }
  return (
    <section className="cms-block grid gap-8 md:grid-cols-2">
      <SectionHeading value={data.intro} />
      <Card>
        {(str(copy.heading) || hasText(copy.description)) && (
          <CardHeader>
            {str(copy.heading) && <CardTitle><h3>{str(copy.heading)}</h3></CardTitle>}
            {hasText(copy.description) && <CardDescription><CmsText value={copy.description} /></CardDescription>}
          </CardHeader>
        )}
        <CardContent>
          <ContactForm
            id={id}
            formKey={key}
            copy={{
              name_label: str(copy.name_label) || "Nama",
              email_label: str(copy.email_label) || "Email",
              message_label: str(copy.message_label) || "Pesan",
              submit_label: str(copy.submit_label) || "Kirim",
              success_message: str(copy.success_message),
              error_message: str(copy.error_message),
            }}
          />
        </CardContent>
        {obj(copy.privacy_link).href ? <CardFooter className="text-sm"><LinkItem value={copy.privacy_link} /></CardFooter> : null}
      </Card>
    </section>
  )
}

/** Also used by the footer (site-footer → newsletter). */
export function Newsletter({ value, id, compact = false }: { value: unknown; id: string; compact?: boolean }) {
  const n = obj(value)
  if (!str(n.heading) && !str(n.email_label)) return null
  if (!newsletterTarget() || !canSubmit()) {
    return <DevHint>Newsletter belum aktif: set <code>SACMS_NEWSLETTER_TYPE</code> (Content Type dengan field <code>email</code>) dan <code>SACMS_FORM_TOKEN</code>.</DevHint>
  }
  const form = (
    <NewsletterForm id={id} emailLabel={str(n.email_label) || "Email"} buttonLabel={str(n.button_label) || "Daftar"} successMessage={str(n.success_message)} />
  )
  if (compact) {
    return (
      <div className="flex flex-col gap-3">
        {str(n.heading) && <p className="font-medium text-foreground">{str(n.heading)}</p>}
        {hasText(n.description) && <p><CmsText value={n.description} /></p>}
        {form}
        <LinkItem value={n.privacy_link} />
      </div>
    )
  }
  return (
    <Card className="bg-muted/40">
      <CardHeader>
        {str(n.heading) && <CardTitle><h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{str(n.heading)}</h2></CardTitle>}
        {hasText(n.description) && <CardDescription className="text-base"><CmsText value={n.description} /></CardDescription>}
      </CardHeader>
      <CardContent className="max-w-xl">{form}</CardContent>
      {obj(n.privacy_link).href ? <CardFooter className="text-sm"><LinkItem value={n.privacy_link} /></CardFooter> : null}
    </Card>
  )
}

export function NewsletterSection({ data, id }: BlockProps) {
  return <section><Newsletter value={data} id={id} /></section>
}
