'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { liquidGlassMotionQuery } from '@/components/liquid-glass'

export function useGlassNavigation<Host extends HTMLElement>(href: string) {
  const router = useRouter()
  const glassRef = useRef<Host>(null)
  const cancelRef = useRef<(() => void) | null>(null)
  const [pressing, setPressing] = useState(false)
  const [pulse, setPulse] = useState(0)

  useEffect(() => () => cancelRef.current?.(), [])

  const onNavigate = (event: { preventDefault: () => void }) => {
    const host = glassRef.current
    if (!host || !window.matchMedia(liquidGlassMotionQuery).matches) return
    event.preventDefault()
    if (cancelRef.current) return

    let timer: number | undefined
    let pulsed = false
    const observer = new MutationObserver(() => {
      if (!pulsed && host.hasAttribute('data-glass-ready')) {
        playPress()
      } else if (pulsed && host.style.getPropertyValue('--glass-bend')) {
        observer.disconnect()
        window.clearTimeout(timer)
        timer = window.setTimeout(navigate, 75)
      }
    })
    const navigate = () => {
      cancelRef.current?.()
      setPressing(false)
      router.push(href)
    }
    const playPress = () => {
      pulsed = true
      window.clearTimeout(timer)
      setPulse((value) => value + 1)
      timer = window.setTimeout(navigate, 200)
    }
    cancelRef.current = () => {
      observer.disconnect()
      window.clearTimeout(timer)
      cancelRef.current = null
    }

    setPressing(true)
    observer.observe(host, { attributeFilter: ['data-glass-ready', 'style'] })
    if (host.hasAttribute('data-glass-ready')) {
      playPress()
    } else {
      // The first touch can mount the lens. Bound the wait when WebGL is unavailable.
      timer = window.setTimeout(navigate, 120)
    }
  }

  return { glassRef, onNavigate, pressing, pulse }
}
