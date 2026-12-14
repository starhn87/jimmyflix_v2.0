'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { CloseIcon, SlidersIcon } from '@/components/icons'
import { LiquidGlass } from '@/components/liquid-glass'
import { LocaleSwitcher } from '@/components/locale-switcher'
import { ThemeToggle } from '@/components/theme-toggle'
import { RegionSwitcher } from '@/components/region-switcher'
import type { HeaderMessages, Locale } from '@/lib/i18n'

export function PreferencesMenu({
  locale,
  messages,
}: {
  locale: Locale
  messages: HeaderMessages
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()

  useEffect(() => {
    if (!open) return

    const closeOnOutsidePress = (event: Event) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }

    document.addEventListener('pointerdown', closeOnOutsidePress)
    document.addEventListener('focusin', closeOnOutsidePress)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePress)
      document.removeEventListener('focusin', closeOnOutsidePress)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return (
    <div ref={containerRef} className="toolbar-settings" data-expanded={open ? '' : undefined}>
      <div
        className="toolbar-settings-glass liquid-control"
        data-glass-host=""
      >
        <LiquidGlass />
        <button
          ref={buttonRef}
          type="button"
          aria-label={open ? messages.closeSettings : messages.settings}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-controls={panelId}
          onClick={() => setOpen((current) => !current)}
          className="toolbar-settings-button grid cursor-pointer place-items-center rounded-full text-ink outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
        >
          <SlidersIcon className="toolbar-settings-icon size-5" />
          <CloseIcon className="toolbar-settings-close size-5" />
        </button>
        <div id={panelId} role="dialog" aria-label={messages.settings} inert={!open} className="toolbar-settings-menu">
          <div className="toolbar-settings-options divide-y divide-tone/10 px-4 pb-3">
            <div className="flex min-h-12 items-center justify-between gap-3">
              <span className="text-sm font-medium text-ink">{messages.language}</span>
              <LocaleSwitcher locale={locale} label={messages.switchLanguage} buttonLabel={messages.languageButton} />
            </div>
            <div className="flex min-h-12 items-center justify-between gap-3">
              <span className="text-sm font-medium text-ink">{messages.theme}</span>
              <ThemeToggle messages={messages} />
            </div>
            <div className="flex min-h-12 items-center justify-between gap-3">
              <span className="text-sm font-medium text-ink">{messages.region}</span>
              <RegionSwitcher locale={locale} messages={messages} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
