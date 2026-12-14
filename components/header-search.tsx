'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { LiquidGlass } from '@/components/liquid-glass'
import { SearchForm } from '@/components/search-form'
import { CloseIcon, SearchIcon } from '@/components/icons'
import type { HeaderMessages, Locale } from '@/lib/i18n'

export function HeaderSearchControl({ locale, messages, initialQuery = '' }: {
  locale: Locale
  messages: HeaderMessages
  initialQuery?: string
}) {
  const [open, setOpen] = useState(false)
  const slotRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const dismiss = (event: Event) => {
      if (event.target instanceof Node && !slotRef.current?.contains(event.target)) setOpen(false)
    }
    const desktop = window.matchMedia('(min-width: 64rem)')
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    desktop.addEventListener('change', closeOnDesktop)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      desktop.removeEventListener('change', closeOnDesktop)
    }
  }, [open])

  return (
    <div ref={slotRef} className="toolbar-search order-3 max-[329px]:col-start-3" data-expanded={open ? '' : undefined}>
      <div
        className="toolbar-search-glass liquid-control"
        data-glass-host=""
        onKeyDown={(event) => {
          if (open && event.key === 'Escape') {
            event.preventDefault()
            setOpen(false)
            buttonRef.current?.focus({ preventScroll: true })
          }
        }}
      >
        <LiquidGlass />
        <div id="header-search-panel" className="toolbar-search-fields">
          <SearchForm locale={locale} messages={messages} initialQuery={initialQuery} inputRef={inputRef} onSearch={() => setOpen(false)} />
        </div>
        <button
          ref={buttonRef}
          type="button"
          aria-label={open ? messages.closeSearch : messages.openSearch}
          aria-expanded={open}
          aria-controls="header-search-panel"
          onClick={() => {
            if (open) {
              setOpen(false)
              return
            }
            // Focus within the tap so a touch browser can open the keyboard.
            flushSync(() => setOpen(true))
            inputRef.current?.focus({ preventScroll: true })
          }}
          className="toolbar-search-toggle grid size-11 place-items-center rounded-full text-ink outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-tone/60 lg:hidden"
        >
          {open ? <CloseIcon className="size-5" /> : <SearchIcon className="size-5" />}
        </button>
      </div>
    </div>
  )
}

export function HeaderSearch({ locale, messages, pathname }: {
  locale: Locale
  messages: HeaderMessages
  pathname: string
}) {
  const params = useSearchParams()
  const query = pathname === '/search' ? params.get('q')?.trim() || '' : ''

  return (
    <HeaderSearchControl
      key={`${pathname}:${query}`}
      locale={locale}
      messages={messages}
      initialQuery={query}
    />
  )
}
