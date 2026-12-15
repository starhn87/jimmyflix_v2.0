import type { ComponentProps } from 'react'
import { ArrowRightIcon, SlidersIcon } from '@/components/icons'
import { LiquidGlass } from '@/components/liquid-glass'
import {
  discoveryGenres,
  discoveryProviders,
  getDiscoveryCopy,
  type DiscoveryFilters,
} from '@/lib/discovery'
import type { Locale } from '@/lib/i18n'
import type { Region } from '@/lib/region'

const filterOptics = { rim: 0.54, fresnel: 0.32, reflection: 0.28, shadow: 0.16 }

function DiscoverySelect(props: ComponentProps<'select'>) {
  return (
    <span className="liquid-discovery-field liquid-control relative mt-2 block rounded-xl" data-glass-host="" data-glass-skip="">
      <LiquidGlass backdrop="#discovery-filters" optics={filterOptics} blur={1} />
      <select
        {...props}
        className="block min-h-11 w-full appearance-none rounded-[inherit] bg-transparent ps-3 pe-9 text-sm text-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tone/65 forced-colors:appearance-auto forced-colors:pe-3"
      />
      <ArrowRightIcon className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 rotate-90 text-subtle forced-colors:hidden" />
    </span>
  )
}

export function DiscoveryForm({
  locale,
  region,
  filters,
}: {
  locale: Locale
  region: Region
  filters: DiscoveryFilters
}) {
  const copy = getDiscoveryCopy(locale)
  const genres = discoveryGenres[filters.mediaType]
  const providers = discoveryProviders[region]

  return (
    <form id="discovery-filters" className="grid gap-4 rounded-3xl border border-tone/10 p-5 shadow-panel sm:grid-cols-2 sm:p-6 lg:grid-cols-6" method="get">
      <label className="text-xs font-semibold text-subtle">
        {copy.mediaType}
        <DiscoverySelect name="kind" defaultValue={filters.mediaType}>
          <option value="movie">{copy.movie}</option>
          <option value="tv">{copy.tv}</option>
        </DiscoverySelect>
      </label>
      <label className="text-xs font-semibold text-subtle">
        {copy.genre}
        <DiscoverySelect name="genre" defaultValue={filters.genre || ''}>
          <option value="">{copy.anyGenre}</option>
          {genres.map((genre) => <option key={genre.id} value={genre.id}>{genre[locale]}</option>)}
        </DiscoverySelect>
      </label>
      <label className="text-xs font-semibold text-subtle">
        {copy.runtime}
        <DiscoverySelect name="runtime" defaultValue={filters.runtime || ''}>
          <option value="">{copy.anyRuntime}</option>
          {[90, 120, 150].map((value) => <option key={value} value={value}>{copy.minutes(value)}</option>)}
        </DiscoverySelect>
      </label>
      <label className="text-xs font-semibold text-subtle">
        {copy.provider}
        <DiscoverySelect name="provider" defaultValue={filters.provider || ''}>
          <option value="">{copy.anyProvider}</option>
          {providers.map((provider) => <option key={provider.id} value={provider.id}>{provider.name}</option>)}
        </DiscoverySelect>
      </label>
      <label className="text-xs font-semibold text-subtle">
        {copy.rating}
        <DiscoverySelect name="rating" defaultValue={filters.minimumRating || ''}>
          <option value="">{copy.anyRating}</option>
          {[6, 7, 8].map((value) => <option key={value} value={value}>{copy.ratingValue(value)}</option>)}
        </DiscoverySelect>
      </label>
      <label className="text-xs font-semibold text-subtle">
        {copy.sort}
        <DiscoverySelect name="sort" defaultValue={filters.sort}>
          <option value="popular">{copy.popular}</option>
          <option value="rated">{copy.rated}</option>
          <option value="recent">{copy.recent}</option>
        </DiscoverySelect>
      </label>
      <div className="flex flex-col justify-end gap-2 sm:col-span-2 lg:col-span-6 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-xs text-faint">{copy.regionLabel(region)}</p>
        <button
          type="submit"
          data-glass-host=""
          data-glass-skip=""
          className="liquid-discovery-submit liquid-control relative inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold text-accent-strong outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
        >
          <LiquidGlass backdrop="#discovery-filters" optics={filterOptics} swell hoverStrength={0.14} />
          <SlidersIcon className="size-4" />
          {copy.apply}
        </button>
      </div>
    </form>
  )
}
