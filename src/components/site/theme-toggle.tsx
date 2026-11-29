"use client"

import { useState } from "react"
import { Monitor, Moon, Sun } from "lucide-react"
import { THEME_COOKIE, type ColorMode } from "@/lib/theme/brand"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const OPTIONS = [
  { value: "light", label: "Terang", Icon: Sun },
  { value: "dark", label: "Gelap", Icon: Moon },
  { value: "system", label: "Ikuti perangkat", Icon: Monitor },
] as const

/**
 * Theme menu (Terang / Gelap / Ikuti perangkat). Sets data-theme on <html>
 * right away (the tokens in globals.css switch on it) and stores the choice
 * in a cookie so the server renders the same theme on the next request.
 */
export function ThemeToggle({ initial, label = "Tema" }: { initial: ColorMode; label?: string }) {
  const [mode, setMode] = useState<ColorMode>(initial)
  const current = OPTIONS.find((o) => o.value === mode) ?? OPTIONS[2]

  function change(value: string) {
    const next = OPTIONS.find((o) => o.value === value)?.value
    if (!next) return
    const root = document.documentElement
    if (next === "system") delete root.dataset.theme
    else root.dataset.theme = next
    document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`
    setMode(next)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`${label}: ${current.label}`} title={`${label}: ${current.label}`}>
          <current.Icon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={mode} onValueChange={change}>
          {OPTIONS.map(({ value, label, Icon }) => (
            <DropdownMenuRadioItem key={value} value={value}>
              <Icon />
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
