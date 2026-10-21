import type { MediaItem, MediaType } from '@/types/tmdb'
import { getLocalePath, type Locale } from '@/lib/i18n'
import type { ImageProps } from 'next/image'

type ImageSize =
  | 'w92'
  | 'w185'
  | 'w300'
  | 'w342'
  | 'w500'
  | 'w780'
  | 'w1280'
  | 'original'

export const getMediaTitle = (
  item: Pick<MediaItem, 'title' | 'name'>,
  locale: Locale = 'en',
) => item.title?.trim() || item.name?.trim() || (locale === 'ko' ? '제목 없음' : 'Untitled')

export const getMediaYear = (
  item: Pick<MediaItem, 'release_date' | 'first_air_date'>,
  locale: Locale = 'en',
) => {
  const date = item.release_date || item.first_air_date
  return date?.slice(0, 4) || (locale === 'ko' ? '연도 미상' : 'Year unknown')
}

export const getMediaType = (
  item: Pick<MediaItem, 'media_type' | 'title'>,
  fallback?: MediaType,
): MediaType => {
  if (item.media_type === 'movie' || item.media_type === 'tv') {
    return item.media_type
  }

  return fallback || (item.title ? 'movie' : 'tv')
}

export const getMediaHref = (item: MediaItem, fallback: MediaType | undefined, locale: Locale) => {
  const mediaType = getMediaType(item, fallback)
  const href = mediaType === 'movie' ? `/movies/${item.id}` : `/tv/${item.id}`
  return getLocalePath(locale, href)
}

export const getImageUrl = (
  path: string | null | undefined,
  size: ImageSize = 'w500',
) => (path ? `https://image.tmdb.org/t/p/${size}${path}` : null)

// MediaImage uses a shared CSS shimmer instead of repeating an SVG data URL
// in every image's HTML and serialized props. A real blurDataURL still wins.
export const imageSkeletonPlaceholder = 'blur' as ImageProps['placeholder']

export const transparentImage = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>')}`

export const getPosterUrl = (path: string | null | undefined) =>
  getImageUrl(path, 'w780') || '/images/defaultPoster.png'

export const getProfileUrl = (path: string | null | undefined) =>
  getImageUrl(path, 'original') || '/images/defaultPerson.png'

export const formatRating = (rating: number | undefined, locale: Locale = 'en') => {
  if (!Number.isFinite(rating) || Number(rating) <= 0) {
    return null
  }

  const value = Number(rating).toFixed(1)
  return {
    value,
    label: locale === 'ko' ? `평점 10점 만점에 ${value}점` : `Rating ${value} out of 10`,
  }
}
