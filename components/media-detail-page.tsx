import 'server-only'

import type { Metadata } from 'next'
import { Suspense } from 'react'
import {
  CollectionDataPanel,
  CreditsDataPanel,
  ProductionDataPanel,
  RelatedTitlesDataSection,
  TvSeasonsDataPanel,
  TrailerDataPanel,
  WatchProvidersDataSection,
} from '@/components/detail-data-panels'
import { DetailView } from '@/components/detail-view'
import { DetailPanelSkeleton, MediaSectionSkeleton, PeopleSectionSkeleton } from '@/components/loading-skeletons'
import { getDictionary } from '@/lib/dictionaries'
import { getImageUrl, getMediaTitle } from '@/lib/media'
import { getMediaDetailRoute, parseDetailRoute } from '@/lib/detail-route'
import { createPageMetadata } from '@/lib/seo'
import { getCollection, getCredits, getRelatedTitles, getTvSeasonDetail, getWatchProviders } from '@/lib/tmdb/detail'
import type { MediaType } from '@/types/tmdb'
import { getRequestRegion } from '@/lib/server-region'

export interface MediaDetailRouteParams {
  locale: string
  id: string
}

interface MediaDetailPageProps {
  params: Promise<MediaDetailRouteParams>
  mediaType: MediaType
}

export async function getMediaDetailMetadata(
  params: Promise<MediaDetailRouteParams>,
  mediaType: MediaType,
): Promise<Metadata> {
  const { locale: rawLocale, id: rawId } = await params
  const { locale, detail } = await getMediaDetailRoute(rawLocale, rawId, mediaType)
  const dictionary = getDictionary(locale)
  return createPageMetadata({
    locale,
    path: `/${mediaType === 'movie' ? 'movies' : 'tv'}/${detail.id}`,
    title: getMediaTitle(detail, locale),
    description: detail.overview || (mediaType === 'movie'
      ? dictionary.detail.movieDescriptionFallback : dictionary.detail.tvDescriptionFallback),
    image: getImageUrl(detail.backdrop_path || detail.poster_path, 'original'),
    type: mediaType === 'movie' ? 'video.movie' : 'video.tv_show',
  })
}

export async function MediaDetailPage({ params, mediaType }: MediaDetailPageProps) {
  const { locale: rawLocale, id: rawId } = await params
  const { locale, id } = parseDetailRoute(rawLocale, rawId)
  const detailRequest = getMediaDetailRoute(rawLocale, rawId, mediaType)
  const regionRequest = getRequestRegion(locale)
  const dictionary = getDictionary(locale)
  const creditsRequest = getCredits(mediaType, id, locale)
  const providersRequest = regionRequest.then((region) => getWatchProviders(mediaType, id, locale, region))
  const relatedRequest = getRelatedTitles(mediaType, id, locale)
  // The panels consume these promises through separate Suspense boundaries.
  // Observe failures immediately in case the primary detail request returns 404.
  void Promise.allSettled([creditsRequest, providersRequest, relatedRequest])
  const { detail } = await detailRequest
  const collectionRequest = mediaType === 'movie' && detail.belongs_to_collection
    ? getCollection(detail.belongs_to_collection.id, locale)
    : undefined
  const regularSeasons = mediaType === 'tv'
    ? (detail.seasons || []).filter((season) => season.season_number > 0)
    : []
  const latestSeason = regularSeasons.at(-1)
  const latestSeasonRequest = latestSeason
    ? getTvSeasonDetail(id, latestSeason.season_number, locale)
    : undefined

  return (
    <DetailView
      detail={detail}
      mediaType={mediaType}
      locale={locale}
      watchProvidersPanel={mediaType === 'movie'
        ? <WatchProvidersDataSection request={providersRequest} locale={locale} showEmpty />
        : undefined}
      trailerPanel={(
        <Suspense fallback={<div role="status" aria-label={dictionary.detail.trailer} className="mt-7 aspect-video w-full animate-pulse rounded-2xl bg-tone/7 motion-reduce:animate-none" />}>
          <TrailerDataPanel detail={detail} mediaType={mediaType} locale={locale} />
        </Suspense>
      )}
      creditsPanel={(
        <Suspense fallback={<div className="pt-7"><PeopleSectionSkeleton label={dictionary.detail.loadingCredits} title={dictionary.detail.cast} /></div>}>
          <CreditsDataPanel request={creditsRequest} locale={locale} />
        </Suspense>
      )}
      productionPanel={(
        <ProductionDataPanel
          detail={detail}
          creditsRequest={creditsRequest}
          providersRequest={providersRequest}
          showProviders={mediaType !== 'movie'}
          locale={locale}
        />
      )}
      collectionPanel={collectionRequest ? (
        <Suspense fallback={<DetailPanelSkeleton label={dictionary.detail.loadingCollection} />}>
          <CollectionDataPanel request={collectionRequest} locale={locale} />
        </Suspense>
      ) : undefined}
      seasonsPanel={mediaType === 'tv' && detail.seasons?.length ? (
        <Suspense fallback={<DetailPanelSkeleton label={dictionary.detail.loadingSeasons} />}>
          <TvSeasonsDataPanel
            seasons={detail.seasons}
            featuredEpisode={detail.next_episode_to_air || detail.last_episode_to_air}
            request={latestSeasonRequest}
            locale={locale}
          />
        </Suspense>
      ) : undefined}
      relatedSection={(
        <Suspense fallback={<MediaSectionSkeleton label={dictionary.detail.loadingRelated} />}>
          <RelatedTitlesDataSection
            request={relatedRequest}
            mediaType={mediaType}
            id={id}
            locale={locale}
          />
        </Suspense>
      )}
    />
  )
}
