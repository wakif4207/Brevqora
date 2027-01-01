import { useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'

function MeasuredRow({ id, top, onHeight, children, index, size }: {
  id: string; top: number; onHeight: (id: string, height: number) => void; children: ReactNode; index: number; size: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const measure = () => onHeight(id, node.getBoundingClientRect().height)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [id, onHeight])
  return <div ref={ref} className="virtual-row" style={{ top }} role="listitem" aria-posinset={index + 1} aria-setsize={size}
    data-virtual-index={index}>{children}</div>
}

export function VirtualList<T>({ items, itemKey, renderItem, estimate = 60, onNavigate, label }: {
  items: T[]; itemKey: (item: T) => string; renderItem: (item: T, index: number) => ReactNode;
  estimate?: number; onNavigate?: (item: T) => void; label: string
}) {
  const viewport = useRef<HTMLDivElement>(null)
  const heights = useRef(new Map<string, number>())
  const [revision, setRevision] = useState(0)
  const [scroll, setScroll] = useState(0)
  const [height, setHeight] = useState(500)
  const [focused, setFocused] = useState<number | null>(null)
  const focusNext = useRef<number | null>(null)
  const measure = useCallback((id: string, value: number) => {
    if (value > 0 && Math.abs((heights.current.get(id) ?? 0) - value) > .5) {
      heights.current.set(id, value); setRevision(n => n + 1)
    }
  }, [])
  useLayoutEffect(() => {
    const node = viewport.current
    if (!node) return
    const resize = () => setHeight(node.clientHeight || 500)
    resize()
    const observer = new ResizeObserver(resize); observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const offsets = useMemo(() => {
    const result = [0]
    for (const item of items) result.push(result[result.length - 1] + (heights.current.get(itemKey(item)) ?? estimate))
    return result
  }, [items, itemKey, estimate, revision])
  const start = Math.max(0, offsets.findIndex(n => n > scroll) - 1)
  const endIndex = offsets.findIndex(n => n >= scroll + height)
  const end = endIndex < 0 ? items.length : Math.min(items.length, endIndex + 3)
  const indices = new Set<number>()
  for (let i = Math.max(0, start - 3); i < end; i++) indices.add(i)
  if (focused !== null && focused < items.length) indices.add(focused)
  useLayoutEffect(() => {
    if (focusNext.current === null) return
    const row = viewport.current?.querySelector<HTMLElement>('[data-virtual-index="' + focusNext.current + '"] .instrument-row')
    if (row) { row.focus({ preventScroll: true }); focusNext.current = null }
  })
  return <div className="virtual-viewport" ref={viewport} role="list" aria-label={label}
    onScroll={e => setScroll(e.currentTarget.scrollTop)}
    onFocusCapture={e => {
      const row = (e.target as HTMLElement).closest<HTMLElement>('[data-virtual-index]')
      if (row) setFocused(Number(row.dataset.virtualIndex))
    }}
    onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(null) }}
    onKeyDown={e => {
      if (!onNavigate || !['ArrowUp', 'ArrowDown'].includes(e.key) || !(e.target as HTMLElement).matches('.instrument-row')) return
      const row = (e.target as HTMLElement).closest<HTMLElement>('[data-virtual-index]')
      if (!row) return
      e.preventDefault()
      const next = Math.max(0, Math.min(items.length - 1, Number(row.dataset.virtualIndex) + (e.key === 'ArrowDown' ? 1 : -1)))
      focusNext.current = next; setFocused(next)
      if (viewport.current) viewport.current.scrollTop = offsets[next]
      setScroll(offsets[next]); onNavigate(items[next])
    }}>
    <div className="virtual-space" style={{ height: offsets[offsets.length - 1] }}>
      {[...indices].sort((a, b) => a - b).map(i => <MeasuredRow key={itemKey(items[i])} id={itemKey(items[i])}
        top={offsets[i]} onHeight={measure} index={i} size={items.length}>{renderItem(items[i], i)}</MeasuredRow>)}
    </div>
  </div>
}
