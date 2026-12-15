'use client'

import { MediaImage } from '@/components/media-image'
import Link from 'next/link'
import { useState } from 'react'
import { StarIcon } from '@/components/icons'
import { LiquidGlass } from '@/components/liquid-glass'
import {
  formatRating,
  getMediaHref,
  getMediaTitle,
  getMediaType,
  getMediaYear,
  getPosterUrl,
  imageSkeletonPlaceholder,
} from '@/lib/media'
import type { MediaType } from '@/types/tmdb'
import type { LibraryMediaItem } from '@/lib/library'
import type { Locale } from '@/lib/i18n'
import { LibraryQuickAction } from '@/components/library-actions'
import { MEDIA_RAIL_IMAGE_SIZES } from '@/components/media-rail-styles'
import { useGlassNavigation } from '@/components/use-glass-navigation'

const englishOrdinalRules = new Intl.PluralRules('en', { type: 'ordinal' })
const ordinalSuffixes: Record<string, string> = { one: 'st', two: 'nd', few: 'rd' }
const posterHoverOptics = { refraction: 0.66, bendDepth: 0.32, rim: 0.4, reflection: 0.25, fresnel: 0.22, shadow: 0 }

export interface MediaCardContentProps {
  item: LibraryMediaItem
  mediaType: MediaType
  highPriority?: boolean
  locale: Locale
  rank?: number
  imageSizes?: string
}

export function MediaCardContent({ item, mediaType, highPriority = false, locale, rank, imageSizes = MEDIA_RAIL_IMAGE_SIZES }: MediaCardContentProps) {
  const title = getMediaTitle(item, locale)
  const type = getMediaType(item, mediaType)
  const href = getMediaHref(item, type, locale)
  const { glassRef, onNavigate, pressing, pulse } = useGlassNavigation<HTMLSpanElement>(href)
  const [hovered, setHovered] = useState(false)
  const year = getMediaYear(item, locale)
  const rating = formatRating(item.vote_average, locale)
  const typeLabel = type === 'movie'
    ? (locale === 'ko' ? '영화' : 'Movie')
    : (locale === 'ko' ? 'TV 프로그램' : 'TV show')

  return (
    <article className="media-card-shell group/library relative min-w-0">
      <Link
        href={href}
        prefetch={false}
        onNavigate={onNavigate}
        onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(true) }}
        onPointerLeave={() => setHovered(false)}
        aria-label={[rank ? (locale === 'ko' ? `${rank}위` : `Rank ${rank}`) : null, title, typeLabel, year, rating?.label].filter(Boolean).join(', ')}
        className="media-card group block min-w-0 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-tone/60 focus-visible:ring-offset-4 focus-visible:ring-offset-canvas"
      >
        <div className="media-card-poster relative isolate aspect-2/3 overflow-hidden rounded-xl border border-tone/8 bg-surface shadow-media">
          <MediaImage
            src={getPosterUrl(item.poster_path)}
            tmdbKind="poster"
            alt={locale === 'ko' ? `${title} 포스터` : `${title} poster`}
            fill
            loading={highPriority ? 'eager' : 'lazy'}
            fetchPriority={highPriority ? 'high' : undefined}
            crossOrigin="anonymous"
            placeholder={imageSkeletonPlaceholder}
            quality={85}
            sizes={imageSizes}
            className="object-cover object-center"
          />
          <span ref={glassRef} aria-hidden="true" data-glass-host="" data-pressing={pressing ? '' : undefined} className="media-card-glass pointer-events-none absolute inset-0 z-10 rounded-[inherit]">
            {hovered || pressing ? (
              <LiquidGlass backdrop=".media-card-poster" trigger=".media-card" optics={pressing ? undefined : posterHoverOptics} blur={1} swell hoverStrength={0.18} pulse={pulse} />
            ) : null}
          </span>
          {rank ? (
            <span aria-hidden="true" data-glass-skip="" className={`absolute top-2 left-2 z-20 inline-flex h-6 min-w-8 items-center justify-center gap-0.5 rounded-md border px-1.5 text-xs leading-none font-semibold tabular-nums ${
              rank <= 3
                ? 'border-white/30 bg-neutral-100 text-neutral-950 shadow-sm shadow-black/25'
                : 'border-white/15 bg-black/75 text-white/90 backdrop-blur-sm'
            }`}>
              {rank}
              <span className="text-[10px] font-normal opacity-70">
                {locale === 'ko' ? '위' : (ordinalSuffixes[englishOrdinalRules.select(rank)] ?? 'th')}
              </span>
            </span>
          ) : null}
          {rating ? (
            <>
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 to-transparent" />
              <span
                aria-label={rating.label}
                data-glass-skip=""
                className="absolute right-2 bottom-2 z-20 inline-flex min-h-7 items-center gap-1 rounded-full border border-tone/15 bg-black/80 px-2 text-xs font-semibold text-white shadow-lg backdrop-blur-sm"
              >
                <StarIcon className="size-3 text-amber-300" />
                {rating.value}
              </span>
            </>
          ) : null}
        </div>
        <div className="mt-3 min-h-15">
          <h3 className="line-clamp-2 text-[0.92rem] leading-[1.35] font-semibold text-ink">
            {title}
          </h3>
          <p className="mt-1 truncate text-xs text-faint">{year}</p>
        </div>
      </Link>
      <LibraryQuickAction item={item} mediaType={type} locale={locale} />
    </article>
  )
}
