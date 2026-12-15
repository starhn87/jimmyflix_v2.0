'use client'

import { type KeyboardEvent, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ArrowRightIcon } from '@/components/icons'
import { LiquidGlass } from '@/components/liquid-glass'

const filterOptics = { rim: 0.54, fresnel: 0.32, reflection: 0.28, shadow: 0.16 }
const subscribeToNothing = () => () => {}
const chevronClassName = 'discovery-select-chevron pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 rotate-90 text-subtle'

interface DiscoverySelectProps {
  name: string
  label: string
  defaultValue: string | number
  selectionKey: string
  options: readonly { value: string | number; label: string }[]
}

export function DiscoverySelect({ name, label, defaultValue, options, selectionKey }: DiscoverySelectProps) {
  const hydrated = useSyncExternalStore(subscribeToNothing, () => true, () => false)
  const id = useId()
  const [selection, setSelection] = useState({ key: selectionKey, value: defaultValue })
  const [panel, setPanel] = useState({ open: false, up: false, height: 256 })
  const [highlight, setHighlight] = useState(0)
  const container = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const search = useRef({ text: '', time: 0 })
  const value = selection.key === selectionKey ? selection.value : defaultValue
  const selected = Math.max(0, options.findIndex((option) => option.value === value))
  const active = options[selected]
  const listId = `${id}-options`

  if (selection.key !== selectionKey) {
    setSelection({ key: selectionKey, value: defaultValue })
    if (panel.open) setPanel({ ...panel, open: false })
  }

  useEffect(() => {
    if (!panel.open) return
    const dismiss = (event: Event) => {
      if (event.target instanceof Node && !container.current?.contains(event.target)) {
        setPanel((current) => ({ ...current, open: false }))
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [panel.open])

  useLayoutEffect(() => {
    const optionsList = list.current
    const option = optionsList?.children[highlight]
    if (!panel.open || !optionsList || !option) return
    const viewport = optionsList.getBoundingClientRect()
    const row = option.getBoundingClientRect()
    if (row.top < viewport.top) optionsList.scrollTop += row.top - viewport.top
    else if (row.bottom > viewport.bottom) optionsList.scrollTop += row.bottom - viewport.bottom
  }, [panel.open, highlight])

  const close = () => setPanel((current) => ({ ...current, open: false }))

  const expand = (index = selected) => {
    const bounds = trigger.current?.getBoundingClientRect()
    if (!bounds) return
    const viewport = window.visualViewport
    const top = viewport?.offsetTop ?? 0
    const bottom = top + (viewport?.height ?? window.innerHeight)
    const headerBottom = document.querySelector('.site-toolbar')?.getBoundingClientRect().bottom ?? top
    const above = bounds.top - Math.max(top, headerBottom)
    const below = bottom - bounds.bottom
    const up = below < Math.min(options.length * 44 + 8, 256) && above > below
    setHighlight(index)
    search.current = { text: '', time: 0 }
    setPanel({ open: true, up, height: Math.max(44, Math.min(256, (up ? above : below) - 8)) })
  }

  const choose = (index: number) => {
    setSelection({ key: selectionKey, value: options[index].value })
    close()
    trigger.current?.focus({ preventScroll: true })
  }

  const handleKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    switch (event.key) {
      case 'Escape':
        if (panel.open) {
          event.preventDefault()
          event.stopPropagation()
          close()
        }
        return
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (panel.open) choose(highlight)
        else expand()
        return
      case 'ArrowUp':
      case 'ArrowDown':
        event.preventDefault()
        if (panel.open) {
          const step = event.key === 'ArrowDown' ? 1 : -1
          setHighlight(Math.max(0, Math.min(options.length - 1, highlight + step)))
        } else {
          expand()
        }
        return
      case 'Home':
      case 'End': {
        event.preventDefault()
        const index = event.key === 'Home' ? 0 : options.length - 1
        if (panel.open) setHighlight(index)
        else expand(index)
        return
      }
    }

    if (event.key.length !== 1 || event.ctrlKey || event.altKey || event.metaKey || event.nativeEvent.isComposing) return
    const now = Date.now()
    const key = event.key.toLocaleLowerCase()
    const text = now - search.current.time < 500 ? search.current.text + key : key
    search.current = { text, time: now }
    const index = options.findIndex((option) => option.label.toLocaleLowerCase().startsWith(text))
    if (index < 0) return
    event.preventDefault()
    if (panel.open) setHighlight(index)
    else {
      expand(index)
      search.current = { text, time: now }
    }
  }

  return (
    <div ref={container} className="min-w-0">
      <label id={`${id}-label`} htmlFor={id} className="block text-xs font-semibold text-subtle">{label}</label>
      <div className="discovery-select relative mt-2 h-[46px]" data-expanded={panel.open ? '' : undefined} data-placement={panel.up ? 'up' : 'down'}>
        <div className="liquid-discovery-field liquid-control rounded-xl" data-glass-host="" data-glass-skip="">
          <LiquidGlass backdrop="#discovery-filters" optics={filterOptics} blur={panel.open ? 12 : 1} />
          {hydrated ? <>
            <input type="hidden" name={name} value={active.value} />
            <button
              ref={trigger}
              id={id}
              type="button"
              role="combobox"
              aria-labelledby={`${id}-label`}
              aria-expanded={panel.open}
              aria-haspopup="listbox"
              aria-controls={listId}
              aria-activedescendant={panel.open ? `${listId}-${highlight}` : undefined}
              onClick={() => panel.open ? close() : expand()}
              onKeyDown={handleKey}
              className="discovery-select-trigger relative flex min-h-11 w-full items-center rounded-[inherit] ps-3 pe-9 text-start text-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tone/65"
            >
              <span className="truncate text-sm font-medium">{active.label}</span>
              <ArrowRightIcon className={chevronClassName} />
            </button>
            <div className="discovery-select-panel" inert={!panel.open}>
              <div className="min-h-0 overflow-hidden">
                <ul ref={list} id={listId} role="listbox" aria-labelledby={`${id}-label`} className="overflow-y-auto overscroll-contain p-1" style={{ maxHeight: panel.height }}>
                  {options.map((option, index) => (
                    <li
                      id={`${listId}-${index}`}
                      key={option.value}
                      role="option"
                      aria-selected={index === selected}
                      data-highlighted={index === highlight ? '' : undefined}
                      onPointerMove={(event) => { if (event.pointerType === 'mouse') setHighlight(index) }}
                      onClick={() => choose(index)}
                      className="flex min-h-11 cursor-pointer items-center rounded-lg px-3 py-2 text-sm wrap-anywhere text-ink aria-selected:font-bold data-highlighted:bg-tone/10"
                    >
                      {option.label}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </> : (
            <div className="relative">
              <select id={id} name={name} defaultValue={defaultValue} className="block h-11 w-full appearance-none rounded-xl bg-transparent ps-3 pe-9 text-sm font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tone/65 forced-colors:appearance-auto forced-colors:pe-3">
                {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
              <ArrowRightIcon className={`${chevronClassName} forced-colors:hidden`} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
