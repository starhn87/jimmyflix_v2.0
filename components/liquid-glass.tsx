'use client'

import dynamic from 'next/dynamic'
import { useSyncExternalStore } from 'react'
import type { GlassOptics } from '@/vendor/liquid-glass/glass-layer'

const GlassLayer = dynamic(() => import('@/vendor/liquid-glass/glass-layer'), { ssr: false })
const preference = '(prefers-reduced-motion: no-preference) and (prefers-reduced-transparency: no-preference)'
const optics: GlassOptics = {
  bendDepth: 0.56,
  refraction: 1.24,
  dispersion: 0.08,
  saturation: 0.88,
  borderColor: 'white',
  borderAlpha: 0.22,
  rim: 0.65,
  mirror: 0,
  cursorLight: false,
  reflection: 0.36,
  fresnel: 0.42,
  shadow: 0.55,
}

function subscribe(notify: () => void) {
  const media = window.matchMedia(preference)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}

export function LiquidGlass({ backdrop, material = 'clear' }: {
  backdrop?: string
  material?: 'clear' | 'tinted'
}) {
  const enabled = useSyncExternalStore(subscribe, () => window.matchMedia(preference).matches, () => false)
  return enabled ? (
    <GlassLayer
      material={material}
      backdrop={backdrop}
      blur={5}
      tint={0.48}
      except="img:not([crossorigin]), img[data-image-loading], video, iframe"
      swell={false}
      pull={false}
      optics={optics}
    />
  ) : null
}
