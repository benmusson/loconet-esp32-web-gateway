import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { cn } from '../core/utils'
import styles from './styles.module.css'

export interface SliderProps {
  value: number
  min?: number
  max?: number
  step?: number
  size?: 'default' | 'lg'
  disabled?: boolean
  /** Every change while dragging or keying. */
  onValueChange: (value: number) => void
  /** Drag released. */
  onValueCommit?: (value: number) => void
  'aria-label'?: string
  className?: string
}

export function Slider({
  value,
  min = 0,
  max = 100,
  step = 1,
  size = 'default',
  disabled,
  onValueChange,
  onValueCommit,
  className,
  ...aria
}: SliderProps) {
  const slider = useRef<HTMLDivElement>(null)
  const thumb = useRef<HTMLSpanElement>(null)
  const dragging = useRef(false)

  const snap = (raw: number) => Math.min(max, Math.max(min, Math.round((raw - min) / step) * step + min))

  const valueAt = (e: PointerEvent) => {
    const rect = slider.current!.getBoundingClientRect()
    return snap(min + Math.min(1, Math.max(0, (e.clientX - rect.left) / (rect.width || 1))) * (max - min))
  }

  const change = (next: number) => {
    if (next !== value) onValueChange(next)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const big = step * 10
    const amount = e.shiftKey ? big : step
    let next: number
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = value + amount
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = value - amount
    else if (e.key === 'PageUp') next = value + big
    else if (e.key === 'PageDown') next = value - big
    else if (e.key === 'Home') next = min
    else if (e.key === 'End') next = max
    else return
    e.preventDefault()
    next = snap(next)
    change(next)
    onValueCommit?.(next)
  }

  const percent = Math.min(100, Math.max(0, ((value - min) / (max - min || 1)) * 100))
  // Keep the thumb inside the track at both ends.
  const half = size === 'lg' ? 14 : 8
  const position = `calc(${percent}% + ${half - (percent / 50) * half}px)`

  return (
    <div
      ref={slider}
      className={cn(styles.slider, className)}
      data-size={size}
      data-disabled={disabled || undefined}
      onPointerDown={(e) => {
        if (disabled) return
        dragging.current = true
        e.currentTarget.setPointerCapture(e.pointerId)
        e.preventDefault()
        thumb.current?.focus()
        change(valueAt(e))
      }}
      onPointerMove={(e) => dragging.current && change(valueAt(e))}
      onPointerUp={(e) => {
        if (!dragging.current) return
        dragging.current = false
        const v = valueAt(e)
        change(v)
        onValueCommit?.(v)
      }}
    >
      <div className={styles.track}>
        <div className={styles.range} style={{ right: `${100 - percent}%` }} />
      </div>
      <span
        ref={thumb}
        className={styles.thumb}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-disabled={disabled || undefined}
        aria-label={aria['aria-label']}
        style={{ left: position }}
        onKeyDown={onKeyDown}
      />
    </div>
  )
}
