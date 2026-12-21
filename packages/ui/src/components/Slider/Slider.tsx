/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type CSSProperties, useEffect, useRef } from 'react'
import {
  mergeProps,
  useFocusRing,
  useNumberFormatter,
  useSlider,
  useSliderThumb,
  VisuallyHidden,
} from 'react-aria'
import { useSliderState } from 'react-stately'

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
  'aria-label': string
  'aria-valuetext'?: string
  onValueChange: (value: number) => void
  onDragStart?: () => void
  onDragEnd?: () => void
}

/**
 * A range slider on React Aria, so keyboard, touch and screen readers work as users expect.
 * `size="lg"` gives a finger-sized thumb. `onDragStart` and `onDragEnd` mark a drag of the thumb
 * or a press on the track.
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
  'aria-valuetext': valueText,
  ...aria
}: SliderProps) {
  const track = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const numberFormatter = useNumberFormatter()
  const props = {
    ...aria,
    value,
    minValue: min,
    maxValue: max,
    step,
    isDisabled: disabled,
    onChange: (next: number | number[]) =>
      onValueChange(Array.isArray(next) ? next[0] : next),
  }
  const state = useSliderState({ ...props, numberFormatter })
  const { groupProps, trackProps } = useSlider(props, state, track)
  const { thumbProps, inputProps, isDragging } = useSliderThumb(
    { index: 0, trackRef: track, inputRef: input, ...aria },
    state
  )
  const { focusProps, isFocusVisible } = useFocusRing()
  const fraction = sliderFraction(value, min, max)
  const drags = useRef({ onDragStart, onDragEnd })
  drags.current = { onDragStart, onDragEnd }
  const wasDragging = useRef(false)

  useEffect(() => {
    if (isDragging === wasDragging.current) return
    wasDragging.current = isDragging
    if (isDragging) drags.current.onDragStart?.()
    else drags.current.onDragEnd?.()
  }, [isDragging])

  return (
    <div
      className={classNames('ui-slider', className)}
      data-size={size}
      data-disabled={disabled || undefined}
      style={{ '--fill': `${fraction * 100}%` } as CSSProperties}
      {...groupProps}
    >
      <div ref={track} className="ui-slider-track" {...trackProps}>
        <div
          className="ui-slider-thumb"
          data-focus-visible={isFocusVisible || undefined}
          {...thumbProps}
          style={{ left: `calc(${fraction} * (100% - var(--thumb)))` }}
        >
          <VisuallyHidden>
            <input
              ref={input}
              {...mergeProps(inputProps, focusProps, {
                'aria-valuetext': valueText ?? inputProps['aria-valuetext'],
              })}
            />
          </VisuallyHidden>
        </div>
      </div>
    </div>
  )
}
