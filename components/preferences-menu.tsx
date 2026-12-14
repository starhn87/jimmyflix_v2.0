'use client'

import { useEffect, useId, useRef } from 'react'
import { CinemaGlass } from '@/components/cinema-glass'
import { CloseIcon, MenuIcon, SlidersIcon } from '@/components/icons'
import { LocaleSwitcher } from '@/components/locale-switcher'
import { ThemeToggle } from '@/components/theme-toggle'
import { RegionSwitcher } from '@/components/region-switcher'
import type { HeaderMessages, Locale } from '@/lib/i18n'

export function PreferencesMenu({
  locale,
  messages,
  open,
  onOpenChange,
}: {
  locale: Locale
  messages: HeaderMessages
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const title = useRef<HTMLHeadingElement>(null)
  const panelId = useId()

  useEffect(() => {
    if (open) title.current?.focus({ preventScroll: true })
  }, [open])

  return (
    <div className="relative" data-header-overlay="settings">
      <button
        type="button"
        aria-label={open ? messages.closeSettings : messages.settings}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={panelId}
        data-glass-host=""
        data-header-trigger="settings"
        onClick={() => onOpenChange(!open)}
        className="cinema-glass-control flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-ink outline-none focus-visible:ring-3 focus-visible:ring-accent/50 sm:px-4"
      >
        <CinemaGlass pulse={open ? 'open' : 'closed'} pull />
        {open ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
        <span className="hidden text-sm font-medium sm:inline">{messages.settings}</span>
      </button>

      {open ? (
        <div
          id={panelId}
          role="dialog"
          aria-labelledby={`${panelId}-title`}
          data-glass-host=""
          className="cinema-menu-panel cinema-utility-panel absolute right-0 w-72 max-w-[calc(100vw-2rem)] p-3"
        >
          <CinemaGlass />
          <h2 ref={title} id={`${panelId}-title`} tabIndex={-1} className="cinema-menu-heading flex items-center gap-2 px-3 pt-2 pb-3 text-base font-semibold text-ink outline-none">
            <SlidersIcon className="size-4.5 text-accent-strong" />
            {messages.settings}
          </h2>
          <div className="cinema-menu-row flex min-h-14 items-center justify-between gap-3 px-3">
            <span className="text-sm font-medium text-muted">{messages.language}</span>
            <LocaleSwitcher
              locale={locale}
              label={messages.switchLanguage}
              buttonLabel={messages.languageButton}
            />
          </div>
          <div className="cinema-menu-row flex min-h-14 items-center justify-between gap-3 px-3">
            <span className="text-sm font-medium text-muted">{messages.theme}</span>
            <ThemeToggle messages={messages} />
          </div>
          <div className="cinema-menu-row flex min-h-14 items-center justify-between gap-3 px-3">
            <span className="text-sm font-medium text-muted">{messages.region}</span>
            <RegionSwitcher locale={locale} messages={messages} />
          </div>
        </div>
      ) : null}
    </div>
  )
}
