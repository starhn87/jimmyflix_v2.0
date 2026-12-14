'use client'

import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { useEffect, useSyncExternalStore } from 'react'
import type { GlassOptics } from '@/vendor/liquid-glass/glass-layer'

const GlassLayer = dynamic(() => import('@/vendor/liquid-glass/glass-layer'), { ssr: false })
const glassAllowed = '(prefers-reduced-motion: no-preference) and (prefers-reduced-transparency: no-preference)'
const getServerSnapshot = () => false
const previewKey = 'jimmyflix-glass-preview'
const optics: GlassOptics = {
  bendMode: 'bezel',
  bendDepth: 0.57,
  refraction: 2.15,
  rimShine: 0.9,
  zoom: 1.06,
  dispersion: 0.65,
  saturation: 1.08,
  borderColor: 'white',
  borderAlpha: 0.24,
  mirror: 1.15,
}

function requestedMaterial() {
  return new URLSearchParams(window.location.search).get('glass')
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(glassAllowed)
  media.addEventListener('change', onChange)
  window.addEventListener('popstate', onChange)
  return () => {
    media.removeEventListener('change', onChange)
    window.removeEventListener('popstate', onChange)
  }
}

function shouldRenderGlass() {
  if (!window.matchMedia(glassAllowed).matches) return false
  const requested = requestedMaterial()
  if (requested === 'liquid' || requested === 'css') return requested === 'liquid'
  try {
    return window.sessionStorage.getItem(previewKey) !== 'css'
  } catch {
    return true
  }
}

export function CinemaGlass({ backdrop, pull = false, pulse, finish = 'clear' }: {
  backdrop?: string
  pull?: boolean
  pulse?: string | null
  finish?: 'clear' | 'tinted'
}) {
  const enabled = useSyncExternalStore(subscribe, shouldRenderGlass, getServerSnapshot)
  const pathname = usePathname()

  useEffect(() => {
    const material = requestedMaterial()
    if (material !== 'liquid' && material !== 'css') return
    try {
      window.sessionStorage.setItem(previewKey, material)
    } catch {
      // The explicit preview URL still works when storage is unavailable.
    }
  }, [pathname])

  return enabled ? (
    <GlassLayer
      backdrop={backdrop}
      material={finish}
      blur={5}
      tint={0.32}
      except="img:not([crossorigin]), img[data-image-loading], video, iframe"
      pull={pull}
      pulse={pulse}
      swell={finish !== 'tinted'}
      optics={optics}
    />
  ) : null
}
