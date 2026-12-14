'use client'

import Link from 'next/link'
import { PlayIcon } from '@/components/icons'
import { LiquidGlass } from '@/components/liquid-glass'
import { useGlassNavigation } from '@/components/use-glass-navigation'

export function HeroDetailLink({ href, label }: { href: string; label: string }) {
  const { glassRef, onNavigate, pulse } = useGlassNavigation<HTMLAnchorElement>(href)

  return (
    <Link
      ref={glassRef}
      href={href}
      prefetch={false}
      onNavigate={onNavigate}
      data-glass-host=""
      className="liquid-hero-action liquid-control relative mt-7 inline-flex min-h-12 items-center gap-2.5 rounded-full px-6 text-sm font-bold text-ink outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-tone/60"
    >
      <LiquidGlass backdrop="#featured-title-section" swell pulse={pulse} />
      <PlayIcon className="size-4" />
      {label}
    </Link>
  )
}
