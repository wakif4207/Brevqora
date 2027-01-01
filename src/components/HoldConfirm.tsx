import { useEffect, useRef, useState } from 'react'

export function HoldConfirm({ label, onConfirm }: { label: string; onConfirm: () => void }) {
  const [holding, setHolding] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const confirm = useRef(onConfirm)
  confirm.current = onConfirm
  function stop() {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    setHolding(false)
  }
  function start() {
    if (timer.current) return
    setHolding(true)
    timer.current = setTimeout(() => {
      timer.current = null; setHolding(false); confirm.current()
    }, 1000)
  }
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  return <div className="hold-control">
    <button type="button" className={'button button-primary hold-button' + (holding ? ' holding' : '')}
      aria-describedby="hold-instruction"
      onPointerDown={e => { if (e.button === 0) { e.currentTarget.setPointerCapture(e.pointerId); start() } }}
      onPointerMove={e => {
        if (!timer.current) return
        const r = e.currentTarget.getBoundingClientRect()
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) stop()
      }}
      onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}
      onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) start() } }}
      onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stop() } }}
      onBlur={stop}>
      <span>{holding ? 'Keep holding…' : label}</span>
    </button>
    <small id="hold-instruction">Hold for one second to confirm. Keyboard users can hold Space or Enter.</small>
  </div>
}