'use client'

import dynamic from 'next/dynamic'
import { useMemo, useSyncExternalStore } from 'react'
import type { GlassOptics } from '@/vendor/liquid-glass/glass-layer'

const GlassLayer = dynamic(() => import('@/vendor/liquid-glass/glass-layer'), { ssr: false })
export const liquidGlassMotionQuery = '(prefers-reduced-motion: no-preference) and (prefers-reduced-transparency: no-preference)'
const defaultOptics: GlassOptics = {
  bendDepth: 0.56,
  refraction: 1.24,
  dispersion: 0.08,
  saturation: 0.88,
  inner: 0.25,
  rim: 0.65,
  mirror: 0,
  cursorLight: false,
  reflection: 0.36,
  fresnel: 0.42,
  shadow: 0.55,
}
const excludedBackdrop = 'img:not([crossorigin]), img[data-image-loading], video, iframe'

function subscribe(notify: () => void) {
  const media = window.matchMedia(liquidGlassMotionQuery)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}

export function LiquidGlass({ backdrop, exclude, optics, material = 'clear', swell = false, hoverStrength, pulse, trigger, tint = 0.05, blur = 1.5 }: {
  backdrop?: string
  exclude?: string
  optics?: GlassOptics
  material?: 'clear' | 'tinted'
  swell?: boolean
  hoverStrength?: number
  pulse?: number
  trigger?: string
  tint?: number
  blur?: number
}) {
  const enabled = useSyncExternalStore(subscribe, () => window.matchMedia(liquidGlassMotionQuery).matches, () => false)
  const tunedOptics = useMemo(() => optics ? { ...defaultOptics, ...optics } : defaultOptics, [optics])
  return enabled ? (
    <GlassLayer
      material={material}
      backdrop={backdrop}
      blur={blur}
      tint={tint}
      except={exclude ? `${excludedBackdrop}, ${exclude}` : excludedBackdrop}
      swell={swell}
      hoverStrength={hoverStrength}
      pulse={pulse}
      trigger={trigger}
      pull={false}
      optics={tunedOptics}
    />
  ) : null
}
