import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { DiscoveryForm } from '@/components/discovery-form'
import { DiscoveryResults } from '@/components/discovery-results'
import { ErrorState } from '@/components/error-state'
import {
  discoveryGenres,
  discoveryProviders,
  getDiscoveryCopy,
  type DiscoveryFilters,
} from '@/lib/discovery'
import { getFirstSearchParam, type SearchParamValue } from '@/lib/params'
import { isLocale, type Locale } from '@/lib/i18n'
import type { Region } from '@/lib/region'
import { getRequestRegion } from '@/lib/server-region'
import { createPageMetadata } from '@/lib/seo'
import { getDiscoveryResults } from '@/lib/tmdb/discover'
import type { MediaType } from '@/types/tmdb'

interface DiscoverPageProps {
  params: Promise<{ locale: string }>
  searchParams: Promise<Record<string, SearchParamValue>>
}

const parseNumber = (value: SearchParamValue) => {
  const parsed = Number(getFirstSearchParam(value))
  return Number.isSafeInteger(parsed) ? parsed : null
}

function parseFilters(
  query: Record<string, SearchParamValue>,
  region: 'KR' | 'US',
): DiscoveryFilters {
  const mediaType: MediaType = getFirstSearchParam(query.kind) === 'tv' ? 'tv' : 'movie'
  const genre = parseNumber(query.genre)
  const provider = parseNumber(query.provider)
  const runtime = parseNumber(query.runtime)
  const rating = parseNumber(query.rating)
  const sortValue = getFirstSearchParam(query.sort)
  const sort: DiscoveryFilters['sort'] = sortValue === 'rated' || sortValue === 'recent'
    ? sortValue
    : 'popular'

  return {
    mediaType,
    genre: discoveryGenres[mediaType].some((option) => option.id === genre) ? genre : null,
    provider: discoveryProviders[region].some((option) => option.id === provider) ? provider : null,
    runtime: runtime === 90 || runtime === 120 || runtime === 150 ? runtime : null,
    minimumRating: rating === 6 || rating === 7 || rating === 8 ? rating : null,
    sort,
  }
}

export async function generateMetadata({ params }: DiscoverPageProps): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const copy = getDiscoveryCopy(locale)
  return createPageMetadata({
    locale,
    path: '/discover',
    title: copy.metadataTitle,
    description: copy.metadataDescription,
    noIndex: true,
  })
}

async function DiscoverMatches({ filters, locale, region, selectionKey }: {
  filters: DiscoveryFilters
  locale: Locale
  region: Region
  selectionKey: string
}) {
  let result: Awaited<ReturnType<typeof getDiscoveryResults>> | null
  try {
    result = await getDiscoveryResults(filters, locale, region)
  } catch {
    result = null
  }

  if (result) {
    return <DiscoveryResults key={selectionKey} items={result.items} mediaType={filters.mediaType} locale={locale} />
  }

  return (
    <div className="mx-auto mt-9 max-w-[1600px] px-4 sm:px-6 lg:px-10">
      <ErrorState
        title={locale === 'ko' ? '작품을 불러오지 못했습니다' : 'Could not load titles'}
        message={locale === 'ko' ? '조건을 유지한 채 다시 시도해 주세요.' : 'Try the same preferences again.'}
        retryLabel={locale === 'ko' ? '다시 시도' : 'Try again'}
        retryingLabel={locale === 'ko' ? '다시 시도 중…' : 'Trying again…'}
      />
    </div>
  )
}

function DiscoverMatchesSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="mx-auto mt-10 max-w-[1600px] animate-pulse space-y-14 px-4 motion-reduce:animate-none sm:px-6 lg:px-10">
      {[3, 7].map((count) => (
        <div key={count} aria-hidden="true" className={count === 3 ? 'max-w-2xl' : undefined}>
          <div className="mb-5 h-10 w-40 rounded-lg bg-tone/7" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7">
            {Array.from({ length: count }, (_, index) => (
              <div key={index}>
                <div className="aspect-2/3 rounded-xl bg-tone/7" />
                <div className="mt-3 h-15"><div className="h-4 w-4/5 rounded bg-tone/7" /></div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export default async function DiscoverPage({ params, searchParams }: DiscoverPageProps) {
  const [{ locale }, query] = await Promise.all([params, searchParams])
  if (!isLocale(locale)) return null
  const region = await getRequestRegion(locale)
  const filters = parseFilters(query, region)
  const copy = getDiscoveryCopy(locale)
  const selectionKey = JSON.stringify([locale, region, query])

  return (
    <main className="pb-20">
      <header className="mx-auto max-w-[1600px] px-4 pt-6 sm:px-6 sm:pt-8 lg:px-10">
        <h1 className="sr-only">{copy.metadataTitle}</h1>
        <div className="relative">
          <DiscoveryForm locale={locale} region={region} filters={filters} selectionKey={selectionKey} />
          {filters.provider ? (
            <Link href="https://www.justwatch.com/" target="_blank" rel="noreferrer" className="absolute start-0 top-full mt-2 inline-flex text-xs text-faint underline decoration-tone/30 underline-offset-4 transition hover:text-ink">
              {copy.justWatch}
            </Link>
          ) : null}
        </div>
      </header>

      <Suspense fallback={<DiscoverMatchesSkeleton label={copy.allMatches} />}>
        <DiscoverMatches filters={filters} locale={locale} region={region} selectionKey={selectionKey} />
      </Suspense>
    </main>
  )
}
