'use client'

import {
  type KeyboardEvent,
  type ReactNode,
  useDeferredValue,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { useHorizontalScroll } from '@/components/use-horizontal-scroll'
import { getScrollBehavior } from '@/lib/browser-motion'
import { CinemaGlass } from '@/components/cinema-glass'
import { ArrowLeftIcon, ArrowRightIcon, FilmIcon, GalleryIcon, PeopleIcon, PlayIcon, TvIcon } from '@/components/icons'

const tabIcons = {
  trailer: PlayIcon,
  gallery: GalleryIcon,
  credits: PeopleIcon,
  production: FilmIcon,
  collection: GalleryIcon,
  seasons: TvIcon,
}

export interface DetailTab {
  id: string
  label: string
  content: ReactNode
}

interface DetailTabsProps {
  tabs: DetailTab[]
  label: string
  scrollBackwardLabel: string
  scrollForwardLabel: string
}

export function DetailTabs({
  tabs,
  label,
  scrollBackwardLabel,
  scrollForwardLabel,
}: DetailTabsProps) {
  const instanceId = useId().replaceAll(':', '')
  const [selectedId, setSelectedId] = useState(tabs[0]?.id || '')
  const renderedId = useDeferredValue(selectedId)
  const { track: scroller, edges, scroll } = useHorizontalScroll<HTMLDivElement>(tabs.length)
  const buttons = useRef<Array<HTMLButtonElement | null>>([])
  const track = useRef<HTMLDivElement>(null)
  const selected = tabs.find((tab) => tab.id === selectedId) || tabs[0]
  const rendered = tabs.find((tab) => tab.id === renderedId) || selected
  const tabListId = `${instanceId}-tab-list`

  useLayoutEffect(() => {
    const row = track.current
    const active = row?.querySelector<HTMLButtonElement>('button[aria-selected="true"]')
    if (!row || !active) return

    const alignIndicator = () => {
      row.style.setProperty('--tab-left', `${active.offsetLeft}px`)
      row.style.setProperty('--tab-width', `${active.offsetWidth}px`)
    }
    alignIndicator()
    const resize = new ResizeObserver(alignIndicator)
    resize.observe(row)
    resize.observe(active)
    return () => resize.disconnect()
  }, [selected?.id])

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index

    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = tabs.length - 1

    if (nextIndex === index) return

    event.preventDefault()
    const nextTab = tabs[nextIndex]
    setSelectedId(nextTab.id)
    buttons.current[nextIndex]?.focus()
  }

  if (!selected) return null

  return (
    <div>
      <div className="cinema-tab-surface relative rounded-full" data-glass-host="">
        <CinemaGlass backdrop=".cinema-detail" pulse={selected.id} />
        <div
          ref={scroller}
          className="no-scrollbar overflow-x-auto rounded-full p-1"
        >
          <div ref={track} id={tabListId} role="tablist" aria-label={label} className="cinema-tab-track relative flex w-max min-w-full gap-1">
            <span className="cinema-tab-pill" aria-hidden="true" />
            {tabs.map((tab, index) => {
              const active = selected.id === tab.id
              const Icon = tabIcons[tab.id as keyof typeof tabIcons] ?? FilmIcon
              const tabId = `${instanceId}-${tab.id}-tab`
              const panelId = `${instanceId}-${tab.id}-panel`

              return (
                <button
                  key={tab.id}
                  ref={(element) => {
                    buttons.current[index] = element
                  }}
                  id={tabId}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={panelId}
                  tabIndex={active ? 0 : -1}
                  onClick={(event) => {
                    setSelectedId(tab.id)
                    event.currentTarget.scrollIntoView({ behavior: getScrollBehavior(), block: 'nearest', inline: 'center' })
                  }}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                  className="cinema-tab flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent sm:px-5"
                >
                  <Icon className="size-4" />
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        {edges.previous ? (
          <>
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-px left-px w-13 rounded-l-full bg-gradient-to-r from-canvas via-canvas/85 to-transparent" />
            <button
              type="button"
              aria-label={scrollBackwardLabel}
              aria-controls={tabListId}
              onClick={() => scroll(-1, 0.72, 160)}
              className="cinema-tab-arrow absolute top-1/2 left-1 grid size-11 -translate-y-1/2 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <ArrowLeftIcon className="size-5" />
            </button>
          </>
        ) : null}

        {edges.next ? (
          <>
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-px right-px w-13 rounded-r-full bg-gradient-to-l from-canvas via-canvas/85 to-transparent" />
            <button
              type="button"
              aria-label={scrollForwardLabel}
              aria-controls={tabListId}
              onClick={() => scroll(1, 0.72, 160)}
              className="cinema-tab-arrow absolute top-1/2 right-1 grid size-11 -translate-y-1/2 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <ArrowRightIcon className="size-5" />
            </button>
          </>
        ) : null}
      </div>

      <div
        id={`${instanceId}-${selected.id}-panel`}
        role="tabpanel"
        aria-labelledby={`${instanceId}-${selected.id}-tab`}
        aria-busy={selected.id !== rendered.id}
        tabIndex={0}
        className="min-w-0 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-accent/25"
      >
        {rendered.content}
      </div>
    </div>
  )
}
