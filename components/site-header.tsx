'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { Suspense, useEffect, useRef, useState, type CSSProperties } from 'react'
import { CinemaGlass } from '@/components/cinema-glass'
import { HeaderSearch, HeaderSearchControl } from '@/components/header-search'
import { BookmarkIcon, FilmIcon, TrendIcon, TvIcon } from '@/components/icons'
import { PreferencesMenu } from '@/components/preferences-menu'
import { ThemePreferenceSync } from '@/components/theme-toggle'
import { getLocalePath, type HeaderMessages, type Locale } from '@/lib/i18n'

type HeaderPanel = 'search' | 'settings'

export function SiteHeader({ locale, messages }: { locale: Locale; messages: HeaderMessages }) {
  const pathname = usePathname()
  const routePath = pathname.replace(/^\/(?:en|ko)(?=\/|$)/, '') || '/'
  const header = useRef<HTMLElement>(null)
  const [popover, setPopover] = useState<{ panel: HeaderPanel; pathname: string } | null>(null)
  const openPanel = popover?.pathname === pathname ? popover.panel : null
  const [pressedTab, setPressedTab] = useState<number | null>(null)
  const setPanelOpen = (panel: HeaderPanel, open: boolean) => {
    if (open) {
      setPopover({ panel, pathname })
      return
    }
    setPopover(current => current?.panel === panel ? null : current)
  }

  useEffect(() => {
    if (!openPanel) return

    const pointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest(`[data-header-overlay="${openPanel}"]`)) {
        setPopover(null)
      }
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      event.preventDefault()
      setPopover(null)
      header.current?.querySelector<HTMLButtonElement>(`[data-header-trigger="${openPanel}"]`)?.focus({ preventScroll: true })
    }
    const desktop = window.matchMedia('(min-width: 64rem)')
    const clearMobileSearch = () => {
      if (desktop.matches && openPanel === 'search') setPopover(null)
    }

    document.addEventListener('pointerdown', pointerDown)
    document.addEventListener('keydown', escape)
    desktop.addEventListener('change', clearMobileSearch)
    return () => {
      document.removeEventListener('pointerdown', pointerDown)
      document.removeEventListener('keydown', escape)
      desktop.removeEventListener('change', clearMobileSearch)
    }
  }, [openPanel])

  const navigation = [
    { href: '/', label: messages.movies, icon: FilmIcon, match: routePath === '/' || routePath.startsWith('/movies') },
    { href: '/tv', label: messages.tv, icon: TvIcon, match: routePath.startsWith('/tv') },
    { href: '/trend', label: messages.trend, icon: TrendIcon, match: routePath.startsWith('/trend') },
    { href: '/library', label: messages.library, icon: BookmarkIcon, match: routePath.startsWith('/library') || routePath.startsWith('/discover') },
  ]
  const selectedTab = navigation.findIndex((item) => item.match)
  const activeTab = pressedTab ?? selectedTab
  const search = {
    locale,
    messages,
    open: openPanel === 'search',
    onOpenChange: (open: boolean) => setPanelOpen('search', open),
  }

  return (
    <header ref={header} className="cinema-header sticky top-0 z-50" data-open-panel={openPanel ?? undefined}>
      <ThemePreferenceSync />
      <div className="cinema-header-content mx-auto grid max-w-[1600px] items-center gap-x-2 px-4 sm:px-6 lg:px-10">
        <Link
          href={getLocalePath(locale)}
          prefetch={false}
          aria-label={messages.home}
          className="group order-1 flex w-fit shrink-0 items-center gap-2 rounded-lg text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span className="grid size-9 place-items-center transition-transform group-hover:scale-105 sm:size-10">
            <Image
              src="/icon.svg"
              alt=""
              width={40}
              height={40}
              sizes="40px"
              loading="eager"
              unoptimized
            />
          </span>
          <span className="cinema-wordmark text-lg font-bold tracking-tight">
            Jimmyflix
          </span>
        </Link>

        <Suspense fallback={<HeaderSearchControl {...search} />}>
          <HeaderSearch {...search} pathname={routePath} />
        </Suspense>
        <div className="order-4 flex items-center">
          <PreferencesMenu locale={locale} messages={messages} open={openPanel === 'settings'} onOpenChange={(open) => setPanelOpen('settings', open)} />
        </div>

        <nav
          aria-label={messages.primaryNavigation}
          className="cinema-dock order-2 min-w-0"
          data-glass-host=""
        >
          <CinemaGlass pulse={selectedTab < 0 ? null : String(selectedTab)} />
          <ul
            style={{ '--dock-current': Math.max(0, activeTab), '--dock-pill-opacity': Number(activeTab >= 0) } as CSSProperties}
            onPointerUp={() => setPressedTab(null)}
            onPointerCancel={() => setPressedTab(null)}
            onPointerLeave={() => setPressedTab(null)}
          >
            {navigation.map((item, index) => {
              const current = item.match
              return (
                <li key={item.href}>
                  <Link
                    href={getLocalePath(locale, item.href)}
                    prefetch={false}
                    aria-current={current ? 'page' : undefined}
                    onPointerDown={(event) => {
                      if (event.button === 0) setPressedTab(index)
                    }}
                    className="relative flex min-h-11 items-center justify-center rounded-full px-2 font-semibold outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <item.icon className="size-5" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

      </div>
    </header>
  )
}
