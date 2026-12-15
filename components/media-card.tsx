import { MediaCardContent, type MediaCardContentProps } from '@/components/media-card-content'
import { getMediaType } from '@/lib/media'
import type { MediaItem, MediaType } from '@/types/tmdb'

type MediaCardProps = Omit<MediaCardContentProps, 'item'> & {
  item: MediaItem
  mediaType?: MediaType
}

export function MediaCard({ item, mediaType, ...props }: MediaCardProps) {
  const type = getMediaType(item, mediaType)
  const { id, title, name, poster_path, vote_average, release_date, first_air_date } = item
  // Keep server-rendered cards, but send fields instead of repeating their
  // entire element trees in the RSC payload for every rail item.
  return (
    <MediaCardContent
      {...props}
      item={{ id, title, name, poster_path, vote_average, release_date, first_air_date, media_type: type }}
    />
  )
}
