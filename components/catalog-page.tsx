import 'server-only'

import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CatalogHero, AsyncMediaSection } from '@/components/catalog-content'
import { CATALOG_RAIL_STACK_CLASS_NAME } from '@/components/media-rail-styles'
import { HeroSkeleton, MediaSectionSkeleton } from '@/components/loading-skeletons'
import { RecentlyViewedSection } from '@/components/recently-viewed'
import { StreamingProviderSection } from '@/components/streaming-provider-section'
import { getDictionary } from '@/lib/dictionaries'
import type { Locale } from '@/lib/i18n'
import type { Region } from '@/lib/region'
import { getMovieSectionRequests, getTvSectionRequests } from '@/lib/tmdb/catalog'
import { getCatalogFeaturedItem } from '@/lib/tmdb/catalog-hero'
import { getStreamingDiscovery } from '@/lib/tmdb/streaming'
import type { MediaType } from '@/types/tmdb'
import { createPageMetadata } from '@/lib/seo'

interface CatalogPageProps {
  locale: Locale
  mediaType: MediaType
  requestedProviderId: number | null
  region: Region
}

const getSectionLoadingLabel = (title: string, locale: Locale) => (
  locale === 'ko' ? `${title} 불러오는 중` : `Loading ${title}`
)

export function getCatalogMetadata(locale: Locale, mediaType: MediaType): Metadata {
  const dictionary = getDictionary(locale)
  const catalog = mediaType === 'movie' ? dictionary.movies : dictionary.tv

  return createPageMetadata({
    locale,
    path: mediaType === 'movie' ? '/' : '/tv',
    title: catalog.metadataTitle,
    description: catalog.metadataDescription,
  })
}

export function CatalogPage({ locale, mediaType, requestedProviderId, region }: CatalogPageProps) {
  const dictionary = getDictionary(locale)
  const catalog = mediaType === 'movie' ? dictionary.movies : dictionary.tv
  const featuredRequest = getCatalogFeaturedItem(mediaType, locale, region)
  const sections = mediaType === 'movie'
    ? getMovieSectionRequests(locale, region)
    : getTvSectionRequests(locale, region)
  const [leadSection, ...remainingSections] = sections
  const streamingRequest = getStreamingDiscovery(mediaType, requestedProviderId, locale, undefined, region)
  const basePath = mediaType === 'movie' ? '/' : '/tv'

  return (
    <main className={mediaType === 'movie' ? 'cinema-home' : undefined}>
      <Suspense key={`${mediaType}:${region}:hero`} fallback={<HeroSkeleton label={catalog.loadingFeatured} />}>
        <CatalogHero
          featuredRequest={featuredRequest}
          requests={sections}
          mediaType={mediaType}
          eyebrow={catalog.featured}
          heading={catalog.heading}
          errorTitle={catalog.unavailable}
          locale={locale}
        />
      </Suspense>
      <div className={`catalog-rails ${CATALOG_RAIL_STACK_CLASS_NAME}`}>
        <Suspense
          key={`${mediaType}:${region}:${leadSection.id}`}
          fallback={<MediaSectionSkeleton label={getSectionLoadingLabel(leadSection.title, locale)} />}
        >
          <AsyncMediaSection request={leadSection.request} locale={locale} />
        </Suspense>
        <Suspense
          key={`${mediaType}:${region}:streaming`}
          fallback={<MediaSectionSkeleton label={dictionary.sections.loadingStreaming} withToolbar />}
        >
          <StreamingProviderSection request={streamingRequest} locale={locale} region={region} basePath={basePath} />
        </Suspense>
        {remainingSections.map((section) => (
          <Suspense
            key={`${region}:${section.id}`}
            fallback={<MediaSectionSkeleton label={getSectionLoadingLabel(section.title, locale)} />}
          >
            <AsyncMediaSection request={section.request} locale={locale} />
          </Suspense>
        ))}
        {mediaType === 'movie' ? (
          <RecentlyViewedSection
            locale={locale}
            title={dictionary.sections.recentlyViewed}
            description={dictionary.sections.recentlyViewedDescription}
            backwardLabel={dictionary.common.scrollBackward(dictionary.sections.recentlyViewed)}
            forwardLabel={dictionary.common.scrollForward(dictionary.sections.recentlyViewed)}
          />
        ) : null}
      </div>
    </main>
  )
}
