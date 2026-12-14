import { MediaImage } from '@/components/media-image'
import { CinemaGlass } from '@/components/cinema-glass'
import Link from 'next/link'
import { PlayIcon, StarIcon } from '@/components/icons'
import {
  formatRating,
  getImageUrl,
  getMediaHref,
  getMediaTitle,
  getMediaYear,
  imageSkeletonPlaceholder,
} from '@/lib/media'
import type { MediaItem, MediaType } from '@/types/tmdb'
import type { Locale } from '@/lib/i18n'

interface HeroProps {
  item: MediaItem
  mediaType: MediaType
  eyebrow: string
  locale: Locale
}

export function Hero({ item, mediaType, eyebrow, locale }: HeroProps) {
  const title = getMediaTitle(item, locale)
  const rating = formatRating(item.vote_average, locale)
  const backdrop = getImageUrl(item.backdrop_path, 'original')

  return (
    <section aria-labelledby="featured-title" className="catalog-feature relative isolate min-h-[520px] overflow-hidden sm:min-h-[600px] lg:min-h-[680px]">
      {backdrop ? (
        <div className="absolute inset-0 -z-30">
          <MediaImage
            src={backdrop}
            tmdbKind="hero"
            alt=""
            fill
            preload
            fetchPriority="high"
            placeholder={imageSkeletonPlaceholder}
            quality={85}
            sizes="100vw"
            className="object-cover object-top"
            crossOrigin="anonymous"
          />
        </div>
      ) : null}
      <div className="absolute inset-0 -z-20 hero-vignette" />
      <div className="hero-bottom-fade absolute inset-0 -z-10" />
      <div className="catalog-feature-content mx-auto flex min-h-[520px] max-w-[1600px] items-end px-4 pb-20 sm:min-h-[600px] sm:px-6 sm:pb-24 lg:min-h-[680px] lg:px-10 lg:pb-28">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.24em] text-accent uppercase sm:text-sm">
            {eyebrow}
          </p>
          <h1 id="featured-title" className="mt-4 text-4xl leading-[1.04] font-bold tracking-[-0.035em] text-balance text-ink sm:text-6xl lg:text-7xl">
            {title}
          </h1>
          <div className="cinema-facts mt-5 flex flex-wrap items-center gap-2 text-sm text-muted">
            {rating ? (
              <span aria-label={rating.label} className="cinema-fact cinema-fact-rating" data-glass-host="">
                <CinemaGlass finish="tinted" />
                <StarIcon className="size-3.5 text-warning" />
                {rating.value}/10
              </span>
            ) : null}
            <span className="cinema-fact" data-glass-host="">
              <CinemaGlass finish="tinted" />
              {getMediaYear(item, locale)}
            </span>
          </div>
          {item.overview ? (
            <p className="mt-5 line-clamp-3 max-w-xl text-sm leading-6 text-muted/90 sm:text-base sm:leading-7">
              {item.overview}
            </p>
          ) : null}
          <Link
            href={getMediaHref(item, mediaType, locale)}
            prefetch={false}
            data-glass-host=""
            className="cinema-feature-action mt-7 inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-sm font-bold outline-none transition focus-visible:ring-4 focus-visible:ring-accent/40"
          >
            <CinemaGlass backdrop=".catalog-feature" pull />
            <PlayIcon className="size-4" />
            {locale === 'ko' ? '상세 보기' : 'View details'}
          </Link>
        </div>
      </div>
    </section>
  )
}
