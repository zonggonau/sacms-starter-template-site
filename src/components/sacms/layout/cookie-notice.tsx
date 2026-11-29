"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { CONSENT_COOKIE, COOKIE_PREFERENCES_EVENT, type Consent } from "@/lib/cookie-names"

/**
 * site-settings → cookie-notice (cookie-notice-copy). The banner shows until
 * the visitor accepts or rejects; the choice is stored in the "cookie_consent"
 * cookie ("accepted" | "rejected") for a year. Analytics or other optional
 * scripts should load only when that cookie is "accepted".
 *
 * With preferences_label filled, the banner gets a third button that opens a
 * settings panel (necessary cookies always on, optional cookies as a switch).
 * The same panel opens later from the footer button (CookiePreferencesButton),
 * so a visitor can change the choice.
 */
/** Panel copy. Read from optional cookie-notice-copy fields outside the
 * default model (necessary_label, necessary_description, optional_label,
 * optional_description, save_label); each falls back to the default text. */
export type CookiePanelCopy = {
  necessaryLabel: string
  necessaryDescription: string
  optionalLabel: string
  optionalDescription: string
  saveLabel: string
}

export function CookieNotice({ title, body, acceptLabel, rejectLabel, preferencesLabel, panel, policy, initialOpen, current }: {
  title: string
  /** Rendered on the server with <RichText> (sanitized). */
  body: React.ReactNode
  acceptLabel: string
  rejectLabel: string
  preferencesLabel?: string
  panel: CookiePanelCopy
  policy?: React.ReactNode
  /** True when the visitor has not chosen yet. */
  initialOpen: boolean
  current?: Consent
}) {
  const [bannerOpen, setBannerOpen] = useState(initialOpen)
  const [panelOpen, setPanelOpen] = useState(false)
  const [optional, setOptional] = useState(current === "accepted")

  useEffect(() => {
    if (!preferencesLabel) return
    const open = () => setPanelOpen(true)
    window.addEventListener(COOKIE_PREFERENCES_EVENT, open)
    return () => window.removeEventListener(COOKIE_PREFERENCES_EVENT, open)
  }, [preferencesLabel])

  const choose = (value: Consent) => {
    document.cookie = `${CONSENT_COOKIE}=${value}; path=/; max-age=31536000; samesite=lax`
    setOptional(value === "accepted")
    setBannerOpen(false)
    setPanelOpen(false)
  }

  return (
    <>
      {bannerOpen && !panelOpen && (
        <div role="dialog" aria-modal="false" aria-labelledby="cookie-notice-title" className="fixed inset-x-4 bottom-4 z-50 md:left-auto md:max-w-md">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle id="cookie-notice-title">{title}</CardTitle>
              <CardDescription>{body}</CardDescription>
            </CardHeader>
            <CardFooter className="flex flex-wrap items-center gap-2">
              <Button onClick={() => choose("accepted")}>{acceptLabel}</Button>
              <Button variant="outline" onClick={() => choose("rejected")}>{rejectLabel}</Button>
              {preferencesLabel && (
                <Button variant="ghost" onClick={() => setPanelOpen(true)}>{preferencesLabel}</Button>
              )}
              {policy}
            </CardFooter>
          </Card>
        </div>
      )}
      {preferencesLabel && (
        <Dialog open={panelOpen} onOpenChange={setPanelOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{preferencesLabel}</DialogTitle>
              <DialogDescription asChild>
                <div>{body}</div>
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <Label htmlFor="cookie-necessary">{panel.necessaryLabel}</Label>
                  <p className="text-sm text-muted-foreground">{panel.necessaryDescription}</p>
                </div>
                <Switch id="cookie-necessary" checked disabled aria-readonly />
              </div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <Label htmlFor="cookie-optional">{panel.optionalLabel}</Label>
                  <p className="text-sm text-muted-foreground">{panel.optionalDescription}</p>
                </div>
                <Switch id="cookie-optional" checked={optional} onCheckedChange={setOptional} />
              </div>
            </div>
            <DialogFooter className="flex-wrap gap-2">
              {policy}
              <Button variant="outline" onClick={() => choose("rejected")}>{rejectLabel}</Button>
              <Button variant="outline" onClick={() => choose("accepted")}>{acceptLabel}</Button>
              <Button onClick={() => choose(optional ? "accepted" : "rejected")}>{panel.saveLabel}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}

/** Footer button that reopens the cookie settings panel. */
export function CookiePreferencesButton({ label, className }: { label: string; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(COOKIE_PREFERENCES_EVENT))}>
      {label}
    </button>
  )
}
