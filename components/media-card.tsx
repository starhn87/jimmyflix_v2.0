import { MediaCardContent, type MediaCardContentProps } from '@/components/media-card-content'
import { toLibraryMediaItem } from '@/lib/library'
import { getMediaType } from '@/lib/media'
import type { MediaItem, MediaType } from '@/types/tmdb'

type MediaCardProps = Omit<MediaCardContentProps, 'item' | 'mediaType'> & {
  item: MediaItem
  mediaType?: MediaType
}

export function MediaCard({ item, mediaType, ...props }: MediaCardProps) {
  const type = getMediaType(item, mediaType)
  // Keep server-rendered cards, but send fields instead of repeating their
  // entire element trees in the RSC payload for every rail item.
  return <MediaCardContent {...props} item={toLibraryMediaItem(item, type)} mediaType={type} />
}
