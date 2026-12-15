'use client'

import { useState } from 'react'
import { MediaGrid } from '@/components/media-grid'
import { RefreshIcon } from '@/components/icons'
import { getDiscoveryCopy } from '@/lib/discovery'
import type { Locale } from '@/lib/i18n'
import type { MediaItem, MediaType } from '@/types/tmdb'

export function DiscoveryResults({
  items,
  mediaType,
  locale,
}: {
  items: MediaItem[]
  mediaType: MediaType
  locale: Locale
}) {
  const copy = getDiscoveryCopy(locale)
  const [offset, setOffset] = useState(0)

  if (items.length === 0) {
    return (
      <section className="mx-auto mt-9 max-w-[1600px] px-4 sm:px-6 lg:px-10">
        <div className="rounded-3xl border border-tone/10 bg-tone/4 px-5 py-12 text-center">
          <h2 className="text-xl font-semibold text-ink">{copy.emptyTitle}</h2>
          <p className="mt-3 text-sm text-muted">{copy.emptyDescription}</p>
        </div>
      </section>
    )
  }

  const picks = Array.from({ length: Math.min(3, items.length) }, (_, index) => (
    items[(offset + index) % items.length]
  ))

  return (
    <div className="mx-auto mt-10 max-w-[1600px] space-y-14 px-4 sm:px-6 lg:px-10">
      <section aria-labelledby="discovery-picks-title">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="discovery-picks-title" className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">{copy.picksTitle}</h2>
            <p className="mt-1 text-sm text-faint">{copy.picksDescription}</p>
          </div>
          <button
            type="button"
            disabled={items.length <= 3}
            onClick={() => setOffset((current) => (current + 3) % items.length)}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-accent/35 bg-accent/8 px-4 text-sm font-semibold text-accent-strong outline-none transition hover:bg-accent/15 focus-visible:ring-3 focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RefreshIcon className="size-4" />
            {copy.reroll}
          </button>
        </div>
        <div className="max-w-2xl">
          <MediaGrid items={picks} mediaType={mediaType} label={copy.picksTitle} locale={locale} />
        </div>
      </section>

      <section aria-labelledby="discovery-results-title">
        <div className="mb-5">
          <h2 id="discovery-results-title" className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">{copy.allMatches}</h2>
          <p className="mt-1 text-sm text-faint">{copy.resultCount(items.length)}</p>
        </div>
        <MediaGrid items={items} mediaType={mediaType} label={copy.allMatches} locale={locale} />
      </section>
    </div>
  )
}
