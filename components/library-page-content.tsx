'use client'

import Link from 'next/link'
import { useId, useRef, useState, useSyncExternalStore } from 'react'
import { CinemaGlass } from '@/components/cinema-glass'
import { MediaGrid } from '@/components/media-grid'
import { useLibraryEntries } from '@/components/use-library'
import { SlidersIcon } from '@/components/icons'
import { getLocalePath, type Locale } from '@/lib/i18n'
import { getLibraryCopy, libraryStatuses, type LibraryStatus } from '@/lib/library'

const subscribeToNothing = () => () => {}

function LibraryGridSkeleton() {
  return (
    <div role="status" aria-label="Loading library" className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7">
      {Array.from({ length: 7 }, (_, index) => (
        <div key={index} className="min-w-0 animate-pulse motion-reduce:animate-none">
          <div className="aspect-2/3 rounded-xl bg-tone/7" />
          <div className="mt-3 h-4 w-4/5 rounded bg-tone/7" />
          <div className="mt-2 h-3 w-12 rounded bg-tone/5" />
        </div>
      ))}
    </div>
  )
}

export function LibraryPageContent({ locale }: { locale: Locale }) {
  const entries = useLibraryEntries()
  const hydrated = useSyncExternalStore(subscribeToNothing, () => true, () => false)
  const [status, setStatus] = useState<LibraryStatus>('watchlist')
  const instanceId = useId()
  const tabButtons = useRef<Array<HTMLButtonElement | null>>([])
  const copy = getLibraryCopy(locale)
  const labels: Record<LibraryStatus, string> = {
    watchlist: copy.watchlist,
    watched: copy.watched,
    hidden: copy.hidden,
  }
  const items = entries.filter((entry) => entry.status === status).map((entry) => entry.item)

  return (
    <main className="min-h-[calc(100vh-4.5rem)] pb-20">
      <header className="cinema-page-intro mx-auto max-w-[1600px] px-4 pt-10 pb-7 sm:px-6 sm:pt-14 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="text-3xl font-bold tracking-[-0.035em] text-ink sm:text-5xl">{copy.pageTitle}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted sm:text-base">{copy.pageDescription}</p>
          </div>
          <Link
            href={getLocalePath(locale, '/discover')}
            prefetch={false}
            data-glass-host=""
            className="cinema-feature-action inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold outline-none focus-visible:ring-3 focus-visible:ring-accent/50"
          >
            <CinemaGlass pull />
            <SlidersIcon className="size-4" />
            {copy.discoverAction}
          </Link>
        </div>
      </header>

      <section className="mx-auto mt-10 max-w-[1600px] px-4 sm:px-6 lg:px-10" aria-labelledby="library-list-title">
        <h2 id="library-list-title" className="sr-only">{copy.pageDescription}</h2>
        <div role="tablist" aria-label={copy.pageTitle} className="cinema-filter-bar flex w-fit max-w-full flex-wrap gap-1" data-glass-host="">
          <CinemaGlass pulse={status} />
          {libraryStatuses.map((value, index) => {
            const count = entries.filter((entry) => entry.status === value).length
            return (
              <button
                key={value}
                type="button"
                role="tab"
                id={`${instanceId}-${value}`}
                ref={(button) => { tabButtons.current[index] = button }}
                aria-selected={status === value}
                aria-controls={`${instanceId}-panel`}
                tabIndex={status === value ? 0 : -1}
                onClick={() => setStatus(value)}
                onKeyDown={(event) => {
                  const last = libraryStatuses.length - 1
                  const destinations: Record<string, number | undefined> = {
                    ArrowLeft: index === 0 ? last : index - 1,
                    ArrowRight: index === last ? 0 : index + 1,
                    Home: 0,
                    End: last,
                  }
                  const next = destinations[event.key]
                  if (next === undefined) return
                  event.preventDefault()
                  setStatus(libraryStatuses[next])
                  tabButtons.current[next]?.focus()
                }}
                className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-accent ${
                  status === value
                    ? 'border-accent/55 bg-accent/18 text-ink shadow-panel'
                    : 'border-tone/10 bg-tone/4 text-subtle hover:border-accent/25 hover:bg-tone/8 hover:text-ink'
                }`}
              >
                {labels[value]}
                <span className="text-xs tabular-nums text-faint">{count}</span>
              </button>
            )
          })}
        </div>

        <div id={`${instanceId}-panel`} role="tabpanel" aria-labelledby={`${instanceId}-${status}`} className="mt-7">
          {!hydrated ? <LibraryGridSkeleton /> : items.length ? (
            <MediaGrid items={items} mediaType="movie" label={`${labels[status]} · ${copy.count(items.length)}`} locale={locale} />
          ) : (
            <div className="rounded-3xl border border-tone/10 bg-tone/4 px-5 py-12 text-center sm:px-8">
              <h3 className="text-xl font-semibold text-ink">{entries.length ? copy.emptyByStatus(labels[status]) : copy.emptyTitle}</h3>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted">{copy.emptyDescription}</p>
              <Link href={getLocalePath(locale)} className="mt-6 inline-flex min-h-11 items-center rounded-full border border-accent/40 px-5 text-sm font-semibold text-accent-strong outline-none transition hover:bg-accent/10 focus-visible:ring-3 focus-visible:ring-accent/40">
                {copy.browseAction}
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
