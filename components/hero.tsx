import { MediaImage } from '@/components/media-image'
import { HeroDetailLink } from '@/components/hero-detail-link'
import { StarIcon } from '@/components/icons'
import { LiquidGlass } from '@/components/liquid-glass'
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
    <section id="featured-title-section" aria-labelledby="featured-title" className="relative isolate min-h-[520px] overflow-hidden sm:min-h-[600px] lg:min-h-[680px]">
      {backdrop ? (
        <div className="absolute inset-0 -z-30">
          <MediaImage
            src={backdrop}
            tmdbKind="hero"
            alt=""
            fill
            preload
            fetchPriority="high"
            crossOrigin="anonymous"
            placeholder={imageSkeletonPlaceholder}
            quality={85}
            sizes="100vw"
            className="object-cover object-top"
          />
        </div>
      ) : null}
      <div className="absolute inset-0 -z-20 hero-vignette" />
      <div className="hero-bottom-fade absolute inset-0 -z-10" />
      <div className="mx-auto flex min-h-[520px] max-w-[1600px] items-end px-4 pb-20 sm:min-h-[600px] sm:px-6 sm:pb-24 lg:min-h-[680px] lg:px-10 lg:pb-28">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.24em] text-accent uppercase sm:text-sm">
            {eyebrow}
          </p>
          <h1 id="featured-title" className="mt-4 text-4xl leading-[1.04] font-bold tracking-[-0.035em] text-balance text-ink sm:text-6xl lg:text-7xl">
            {title}
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm font-medium text-ink">
            {rating ? (
              <span
                aria-label={rating.label}
                data-glass-host=""
                data-glass-skip=""
                className="liquid-metadata-chip liquid-control relative inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-ink"
              >
                <LiquidGlass backdrop="#featured-title-section" />
                <StarIcon className="size-3.5" />
                {rating.value}/10
              </span>
            ) : null}
            <span
              data-glass-host=""
              data-glass-skip=""
              className="liquid-metadata-chip liquid-control relative inline-flex min-h-8 items-center rounded-full px-3 text-ink"
            >
              <LiquidGlass backdrop="#featured-title-section" />
              {getMediaYear(item, locale)}
            </span>
          </div>
          {item.overview ? (
            <p className="mt-5 line-clamp-3 max-w-xl text-sm leading-6 text-muted/90 sm:text-base sm:leading-7">
              {item.overview}
            </p>
          ) : null}
          <HeroDetailLink
            href={getMediaHref(item, mediaType, locale)}
            label={locale === 'ko' ? '상세 보기' : 'View details'}
          />
        </div>
      </div>
    </section>
  )
}
