'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { Suspense, useState, ViewTransition, type CSSProperties } from 'react'
import { CinemaGlass } from '@/components/cinema-glass'
import { HeaderSearch, HeaderSearchControl } from '@/components/header-search'
import { BookmarkIcon, FilmIcon, TrendIcon, TvIcon } from '@/components/icons'
import { PreferencesMenu } from '@/components/preferences-menu'
import { ThemePreferenceSync } from '@/components/theme-toggle'
import { getLocalePath, type HeaderMessages, type Locale } from '@/lib/i18n'

export function SiteHeader({ locale, messages }: { locale: Locale; messages: HeaderMessages }) {
  const pathname = usePathname()
  const routePath = pathname.replace(/^\/(?:en|ko)(?=\/|$)/, '') || '/'
  const cinema = routePath === '/' || routePath.startsWith('/movies/')
  const [pressedTab, setPressedTab] = useState<number | null>(null)
  const navigation = [
    { href: '/', label: messages.movies, icon: FilmIcon, match: routePath === '/' || routePath.startsWith('/movies') },
    { href: '/tv', label: messages.tv, icon: TvIcon, match: routePath.startsWith('/tv') },
    { href: '/trend', label: messages.trend, icon: TrendIcon, match: routePath.startsWith('/trend') },
    { href: '/library', label: messages.library, icon: BookmarkIcon, match: routePath.startsWith('/library') || routePath.startsWith('/discover') },
  ]

  return (
    <header className={`sticky top-0 z-50 border-b border-tone/8 bg-canvas/90 shadow-header backdrop-blur-xl ${cinema ? 'cinema-header' : ''}`}>
      <ThemePreferenceSync />
      <div className="mx-auto grid min-h-18 max-w-[1600px] grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-0 px-4 max-[329px]:gap-y-1 max-[329px]:py-2 sm:gap-x-3 sm:px-6 lg:min-h-20 lg:grid-cols-[auto_minmax(0,1fr)_minmax(260px,320px)_auto] lg:px-10">
        <Link
          href={getLocalePath(locale)}
          prefetch={false}
          aria-label={messages.home}
          className="group order-1 my-3 flex shrink-0 items-center gap-2 rounded-lg text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
          <span className={`hidden font-mono text-lg font-semibold tracking-tight sm:inline ${cinema ? 'cinema-wordmark' : ''}`}>
            Jimmyflix
          </span>
        </Link>

        <Suspense fallback={<HeaderSearchControl locale={locale} messages={messages} expanded={routePath === '/search'} />}>
          <HeaderSearch locale={locale} messages={messages} pathname={routePath} />
        </Suspense>
        <div className="order-4 flex items-center">
          <PreferencesMenu locale={locale} messages={messages} />
        </div>

        <nav
          aria-label={messages.primaryNavigation}
          className={`order-2 min-w-0 max-[329px]:order-5 max-[329px]:col-span-full max-[329px]:row-start-2 ${cinema ? 'cinema-dock' : ''}`}
          data-glass-host={cinema ? '' : undefined}
        >
          {cinema ? <CinemaGlass /> : null}
          <ul
            className="flex items-center justify-center gap-2 sm:gap-3"
            style={pressedTab === null ? undefined : { '--dock-pressed': pressedTab } as CSSProperties}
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
                    prefetch={!cinema}
                    aria-current={current ? 'page' : undefined}
                    onPointerDown={cinema ? (event) => {
                      if (event.button === 0) setPressedTab(index)
                    } : undefined}
                    className={`relative flex min-h-11 min-w-12 items-center justify-center rounded-lg px-1 text-[0.85rem] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent sm:min-w-20 sm:px-4 sm:text-sm lg:min-w-24 lg:text-base ${
                      current
                        ? 'text-ink'
                        : 'text-subtle hover:bg-tone/5 hover:text-ink'
                    }`}
                  >
                    {cinema ? <item.icon className="cinema-nav-icon hidden size-5" /> : null}
                    <span className="relative">
                      {item.label}
                      {current ? (
                        <ViewTransition name="primary-navigation-indicator" share="auto" default="none">
                          <span aria-hidden="true" className="cinema-nav-underline absolute -bottom-3 left-1/2 h-0.5 w-[calc(100%+0.5rem)] min-w-10 -translate-x-1/2 rounded-full bg-action shadow-[0_0_12px_rgba(167,139,250,0.72)] sm:min-w-12" />
                        </ViewTransition>
                      ) : null}
                    </span>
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
