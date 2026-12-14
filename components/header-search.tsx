'use client'

import { useSearchParams } from 'next/navigation'
import { useRef } from 'react'
import { flushSync } from 'react-dom'
import { SearchForm } from '@/components/search-form'
import { CinemaGlass } from '@/components/cinema-glass'
import { CloseIcon, SearchIcon } from '@/components/icons'
import type { HeaderMessages, Locale } from '@/lib/i18n'

type HeaderSearchProps = {
  locale: Locale
  messages: HeaderMessages
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function HeaderSearchControl({ locale, messages, initialQuery = '', open, onOpenChange }: HeaderSearchProps & { initialQuery?: string }) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <>
      <button
        type="button"
        aria-label={open ? messages.closeSearch : messages.openSearch}
        aria-expanded={open}
        aria-controls="header-search-panel"
        data-glass-host=""
        data-header-overlay="search"
        data-header-trigger="search"
        onClick={() => {
          if (open) {
            onOpenChange(false)
            return
          }
          // Keep focus within the tap so mobile Safari can show the keyboard.
          flushSync(() => onOpenChange(true))
          inputRef.current?.focus({ preventScroll: true })
        }}
        className="cinema-glass-control order-3 grid size-11 shrink-0 place-items-center rounded-full text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent lg:hidden"
      >
        <CinemaGlass pulse={open ? 'open' : 'closed'} pull />
        {open ? <CloseIcon className="size-5" /> : <SearchIcon className="size-5" />}
      </button>
      <div
        id="header-search-panel"
        data-header-overlay="search"
        className={`cinema-search-panel order-3 lg:block ${open ? 'block' : 'hidden'}`}
      >
        {open ? (
          <div className="cinema-search-surface lg:hidden" data-glass-host="" aria-hidden="true">
            <CinemaGlass />
          </div>
        ) : null}
        <SearchForm locale={locale} messages={messages} initialQuery={initialQuery} inputRef={inputRef} onSearch={() => onOpenChange(false)} />
      </div>
    </>
  )
}

export function HeaderSearch({ pathname, ...props }: HeaderSearchProps & { pathname: string }) {
  const params = useSearchParams()
  const query = pathname === '/search' ? params.get('q')?.trim() || '' : ''

  return (
    <HeaderSearchControl
      key={`${pathname}:${query}`}
      {...props}
      initialQuery={query}
    />
  )
}
