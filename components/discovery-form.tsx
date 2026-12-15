import Form from 'next/form'
import { SlidersIcon } from '@/components/icons'
import { DiscoverySelect } from '@/components/discovery-select'
import { LiquidGlass } from '@/components/liquid-glass'
import {
  discoveryGenres,
  discoveryProviders,
  getDiscoveryCopy,
  type DiscoveryFilters,
} from '@/lib/discovery'
import { getLocalePath, type Locale } from '@/lib/i18n'
import type { Region } from '@/lib/region'
import type { GlassOptics } from '@/vendor/liquid-glass/glass-layer'

const submitOptics: GlassOptics = {
  bendMode: 'bezel',
  bendDepth: 0.68,
  refraction: 1.9,
  dispersion: 0.03,
  rimShine: 0.4,
  reflection: 0.48,
  shadow: 0.28,
}

export function DiscoveryForm({
  locale,
  region,
  filters,
  selectionKey,
}: {
  locale: Locale
  region: Region
  filters: DiscoveryFilters
  selectionKey: string
}) {
  const copy = getDiscoveryCopy(locale)
  const genres = discoveryGenres[filters.mediaType]
  const providers = discoveryProviders[region]

  return (
    <Form id="discovery-filters" action={getLocalePath(locale, '/discover')} scroll={false} prefetch={false} className="grid gap-4 rounded-3xl border border-tone/10 p-5 shadow-panel sm:grid-cols-2 sm:p-6 lg:grid-cols-6">
      <DiscoverySelect selectionKey={selectionKey} name="kind" label={copy.mediaType} defaultValue={filters.mediaType} options={[
        { value: 'movie', label: copy.movie },
        { value: 'tv', label: copy.tv },
      ]} />
      <DiscoverySelect selectionKey={selectionKey} name="genre" label={copy.genre} defaultValue={filters.genre ?? ''} options={[
        { value: '', label: copy.anyGenre },
        ...genres.map((genre) => ({ value: genre.id, label: genre[locale] })),
      ]} />
      <DiscoverySelect selectionKey={selectionKey} name="runtime" label={copy.runtime} defaultValue={filters.runtime ?? ''} options={[
        { value: '', label: copy.anyRuntime },
        ...[90, 120, 150].map((value) => ({ value, label: copy.minutes(value) })),
      ]} />
      <DiscoverySelect selectionKey={selectionKey} name="provider" label={copy.provider} defaultValue={filters.provider ?? ''} options={[
        { value: '', label: copy.anyProvider },
        ...providers.map((provider) => ({ value: provider.id, label: provider.name })),
      ]} />
      <DiscoverySelect selectionKey={selectionKey} name="rating" label={copy.rating} defaultValue={filters.minimumRating ?? ''} options={[
        { value: '', label: copy.anyRating },
        ...[6, 7, 8].map((value) => ({ value, label: copy.ratingValue(value) })),
      ]} />
      <DiscoverySelect selectionKey={selectionKey} name="sort" label={copy.sort} defaultValue={filters.sort} options={[
        { value: 'popular', label: copy.popular },
        { value: 'rated', label: copy.rated },
        { value: 'recent', label: copy.recent },
      ]} />
      <div className="flex flex-col justify-end gap-2 sm:col-span-2 lg:col-span-6 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-xs text-faint">{copy.regionLabel(region)}</p>
        <button
          type="submit"
          data-glass-host=""
          data-glass-skip=""
          className="liquid-discovery-submit liquid-control relative inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 text-on-action outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
        >
          <LiquidGlass backdrop="#discovery-filters" optics={submitOptics} blur={0.6} tint={0.9} swell hoverStrength={0.17} />
          <SlidersIcon className="size-4" />
          <span className="text-sm font-semibold">{copy.apply}</span>
        </button>
      </div>
    </Form>
  )
}
