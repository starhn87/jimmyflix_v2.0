import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { ErrorState } from '@/components/error-state'
import { CinemaGlass } from '@/components/cinema-glass'
import { SearchResultsSkeleton } from '@/components/loading-skeletons'
import { MediaGrid } from '@/components/media-grid'
import { SearchPersonCard } from '@/components/search-person-card'
import { getDictionary, type Dictionary } from '@/lib/dictionaries'
import { getLocalePath, isLocale, type Locale } from '@/lib/i18n'
import { getFirstSearchParam } from '@/lib/params'
import { MAX_SEARCH_LENGTH } from '@/lib/search'
import { searchCatalog } from '@/lib/tmdb/search'
import { createPageMetadata } from '@/lib/seo'

interface SearchPageProps {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ q?: string | string[] }>
}

export async function generateMetadata({ params }: SearchPageProps): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const dictionary = getDictionary(locale)
  return createPageMetadata({
    locale,
    path: '/search',
    noIndex: true,
    title: dictionary.search.metadataTitle,
    description: dictionary.search.metadataDescription,
  })
}

function EmptyResults({ query, dictionary }: { query: string; dictionary: Dictionary }) {
  return (
    <section className="mx-auto max-w-2xl rounded-2xl border border-tone/10 bg-tone/4 px-4 py-12 text-center sm:px-6">
      <h2 className="text-xl font-semibold text-ink">{dictionary.search.noMatches(query)}</h2>
      <p className="mt-3 text-sm leading-6 text-subtle">
        {dictionary.search.noMatchesHelp}
      </p>
    </section>
  )
}

async function SearchResults({
  query,
  locale,
  dictionary,
}: {
  query: string
  locale: Locale
  dictionary: Dictionary
}) {
  const { movies, tvShows, people, keywords, unavailable } = await searchCatalog(query, locale)
  const total = movies.length + tvShows.length + people.length
  const groups = [
    { id: 'movie-results-title', label: dictionary.search.movies, count: movies.length },
    { id: 'tv-results-title', label: dictionary.search.tvShows, count: tvShows.length },
    { id: 'people-results-title', label: dictionary.search.people, count: people.length },
  ].filter(({ count }) => count > 0)

  return (
    <div className="mx-auto max-w-[1600px] space-y-10 px-4 sm:px-6 lg:px-10">
      {total > 0 ? (
        <div className="space-y-2 text-sm text-subtle">
          <p>{total === 1 ? dictionary.search.showingOne : dictionary.search.showingMany(total)}</p>
          {keywords.length ? <p>{dictionary.search.topics}: {keywords.join(' · ')}</p> : null}
          {groups.length > 1 ? (
            <nav aria-label={dictionary.search.metadataTitle} className="cinema-filter-bar mt-3 inline-flex max-w-full flex-wrap gap-1" data-glass-host="">
              <CinemaGlass />
              {groups.map(({ id, label, count }) => (
                <a key={id} href={`#${id}`} className="cinema-tab flex min-h-11 items-center gap-2 rounded-full px-3 font-semibold outline-none hover:bg-tone/10 focus-visible:ring-2 focus-visible:ring-accent">
                  {label} <span className="text-xs tabular-nums text-accent-strong">{count}</span>
                </a>
              ))}
            </nav>
          ) : null}
        </div>
      ) : null}

      {people.length > 0 ? (
        <section aria-labelledby="people-results-title">
          <h2 id="people-results-title" className="mb-5 text-xl font-semibold text-ink sm:text-2xl">
            {dictionary.search.people}
          </h2>
          <ul aria-label={dictionary.search.personResultsLabel} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {people.map((person) => (
              <li key={person.id} className="min-w-0">
                <SearchPersonCard person={person} locale={locale} typeLabel={dictionary.search.people} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {unavailable.length ? (
        <ErrorState
          compact
          title={total ? dictionary.search.partialError : dictionary.search.totalError}
          message={dictionary.search.unavailableSources(unavailable.join(', '))}
          retryLabel={dictionary.common.retry}
          retryingLabel={dictionary.common.retrying}
        />
      ) : null}

      {movies.length > 0 ? (
        <section aria-labelledby="movie-results-title">
          <h2 id="movie-results-title" className="mb-5 text-xl font-semibold text-ink sm:text-2xl">
            {dictionary.search.movies}
          </h2>
          <MediaGrid items={movies} mediaType="movie" label={dictionary.search.movieResultsLabel} locale={locale} />
        </section>
      ) : null}

      {tvShows.length > 0 ? (
        <section aria-labelledby="tv-results-title">
          <h2 id="tv-results-title" className="mb-5 text-xl font-semibold text-ink sm:text-2xl">
            {dictionary.search.tvShows}
          </h2>
          <MediaGrid items={tvShows} mediaType="tv" label={dictionary.search.tvResultsLabel} locale={locale} />
        </section>
      ) : null}

      {total === 0 && unavailable.length === 0 ? <EmptyResults query={query} dictionary={dictionary} /> : null}
    </div>
  )
}

export default async function SearchPage({ params, searchParams }: SearchPageProps) {
  const [{ locale }, queryParams] = await Promise.all([params, searchParams])
  if (!isLocale(locale)) return null
  const dictionary = getDictionary(locale)
  const rawQuery = getFirstSearchParam(queryParams.q)
  const query = rawQuery?.trim() || ''

  if (!query) {
    return (
      <main className="cinema-page-intro mx-auto grid min-h-[55vh] max-w-3xl place-items-center px-4 py-16 text-center">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-balance text-ink sm:text-5xl">{dictionary.search.heading}</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-subtle sm:text-base">
            {dictionary.search.intro}
          </p>
          <ul aria-label={dictionary.search.suggestionsLabel} className="mt-7 flex flex-wrap justify-center gap-3">
            {dictionary.search.suggestions.map((suggestion) => (
              <li key={suggestion}>
                <Link href={`${getLocalePath(locale, '/search')}?q=${encodeURIComponent(suggestion)}`} prefetch={false} className="inline-flex min-h-11 items-center rounded-full border border-tone/15 px-4 text-sm text-ink outline-none transition hover:border-accent/60 hover:bg-tone/5 focus-visible:ring-3 focus-visible:ring-accent/40">
                  {suggestion}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
    )
  }

  if (query.length > MAX_SEARCH_LENGTH) {
    return (
      <main className="px-4 py-12">
        <ErrorState
          title={dictionary.search.shorterTitle}
          message={dictionary.search.shorterMessage(MAX_SEARCH_LENGTH)}
          retry={false}
          backHref={getLocalePath(locale, '/search')}
          backLabel={dictionary.search.clear}
        />
      </main>
    )
  }

  return (
    <main className="pb-20">
      <header className="cinema-page-intro mx-auto mb-6 max-w-[1600px] px-4 pt-10 pb-6 sm:px-6 sm:pt-14 lg:px-10">
        <p className="text-xs font-semibold tracking-[0.24em] text-accent uppercase">{dictionary.search.resultsEyebrow}</p>
        <h1 className="mt-3 text-3xl font-bold tracking-[-0.035em] wrap-break-word text-ink sm:text-5xl">“{query}”</h1>
      </header>
      <Suspense key={`results-${locale}-${query}`} fallback={<SearchResultsSkeleton label={dictionary.search.loadingResults} />}>
        <SearchResults query={query} locale={locale} dictionary={dictionary} />
      </Suspense>
    </main>
  )
}
