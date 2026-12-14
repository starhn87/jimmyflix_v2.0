'use client'

import Form from 'next/form'
import { type FormEvent, type RefObject, useState } from 'react'
import { SearchIcon } from '@/components/icons'
import { getLocalePath, type HeaderMessages, type Locale } from '@/lib/i18n'

interface SearchFormProps {
  locale: Locale
  messages: HeaderMessages
  initialQuery?: string
  inputRef: RefObject<HTMLInputElement | null>
  onSearch: () => void
}

export function SearchForm({ locale, messages, initialQuery = '', inputRef, onSearch }: SearchFormProps) {
  const [error, setError] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    const input = inputRef.current
    const query = input?.value.trim() || ''

    if (!query) {
      event.preventDefault()
      setError(messages.searchEmptyError)
      input?.focus()
      return
    }

    if (input) input.value = query
    setError('')
    onSearch()
  }

  return (
    <Form action={getLocalePath(locale, '/search')} prefetch={false} onSubmit={handleSubmit} role="search">
      <label htmlFor="catalog-search" className="sr-only">
        {messages.searchLabel}
      </label>
      <div className="relative">
        <input
          ref={inputRef}
          id="catalog-search"
          name="q"
          type="search"
          defaultValue={initialQuery}
          placeholder={messages.searchPlaceholder}
          maxLength={200}
          onChange={() => { if (error) setError('') }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'catalog-search-error' : undefined}
          spellCheck={false}
          className="h-11 w-full min-w-0 rounded-full bg-transparent py-2 pr-12 pl-11 text-base text-ink outline-none placeholder:text-faint lg:pl-4 lg:text-sm"
        />
        <button
          type="submit"
          aria-label={messages.searchButton}
          className="absolute top-0 left-0 grid size-11 place-items-center rounded-full text-subtle outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent lg:right-0 lg:left-auto"
        >
          <SearchIcon className="size-5" />
        </button>
      </div>
      {error ? (
        <p id="catalog-search-error" role="alert" className="absolute top-full right-0 mt-2 rounded-lg border border-tone/12 bg-canvas px-3 py-2 text-xs text-danger shadow-panel">
          {error}
        </p>
      ) : null}
    </Form>
  )
}
