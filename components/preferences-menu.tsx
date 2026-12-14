'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { MenuIcon } from '@/components/icons'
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
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={open ? messages.closeSettings : messages.settings}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={panelId}
        data-glass-host=""
        onClick={() => setOpen((current) => !current)}
        className="toolbar-settings-button liquid-control grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <LiquidGlass />
        <MenuIcon className="size-5" />
      </button>

      {open ? (
        <div
          id={panelId}
          role="dialog"
          aria-label={messages.settings}
          data-glass-host=""
          className="toolbar-settings-menu liquid-control absolute top-[calc(100%+0.5rem)] right-0 z-50 w-72 max-w-[calc(100vw-2rem)] rounded-2xl p-3 shadow-media"
        >
          <LiquidGlass />
          <div className="flex min-h-14 items-center justify-between gap-3 rounded-xl px-2 hover:bg-tone/5">
            <span className="text-sm font-medium text-muted">{messages.language}</span>
            <LocaleSwitcher
              locale={locale}
              label={messages.switchLanguage}
              buttonLabel={messages.languageButton}
            />
          </div>
          <div className="flex min-h-14 items-center justify-between gap-3 rounded-xl px-2 hover:bg-tone/5">
            <span className="text-sm font-medium text-muted">{messages.theme}</span>
            <ThemeToggle messages={messages} />
          </div>
          <div className="flex min-h-14 items-center justify-between gap-3 rounded-xl px-2 hover:bg-tone/5">
            <span className="text-sm font-medium text-muted">{messages.region}</span>
            <RegionSwitcher locale={locale} messages={messages} />
          </div>
        </div>
      ) : null}
    </div>
  )
}
