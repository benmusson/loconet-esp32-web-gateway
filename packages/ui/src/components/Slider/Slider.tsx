/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CSSProperties } from 'react'

import classNames from '../../utils/classNames'
import sliderFraction from '../../utils/sliderFraction'
import './slider.css'

export interface SliderProps {
  value: number
  min?: number
  max?: number
  step?: number
  size?: 'md' | 'lg'
  disabled?: boolean
  className?: string
  'aria-label'?: string
  'aria-valuetext'?: string
  onValueChange: (value: number) => void
  onDragStart?: () => void
  onDragEnd?: () => void
}

/**
 * A range slider on a native input, so keyboard and touch work as users expect.
 * `size="lg"` gives a finger-sized thumb.
 */
export default function Slider({
  value,
  min = 0,
  max = 100,
  step = 1,
  size = 'md',
  disabled,
  className,
  onValueChange,
  onDragStart,
  onDragEnd,
  ...aria
}: SliderProps) {
  const fill = `${sliderFraction(value, min, max) * 100}%`
  return (
    <input
      type="range"
      className={classNames('ui-slider', className)}
      data-size={size}
      style={{ '--fill': fill } as CSSProperties}
      value={value}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      onChange={(event) => onValueChange(Number(event.target.value))}
      onPointerDown={onDragStart}
      onPointerUp={onDragEnd}
      onPointerCancel={onDragEnd}
      {...aria}
    />
  )
}
