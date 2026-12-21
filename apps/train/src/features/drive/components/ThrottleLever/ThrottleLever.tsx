/* SPDX-License-Identifier: GPL-3.0-or-later */
import { sliderFraction } from '@loconet-web-gateway/ui'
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

import speedNotches from '../../utils/speedNotches'
import speedWords from '../../utils/speedWords'
import './throttleLever.css'

export interface ThrottleLeverProps {
  speed: number
  limit: number
  disabled: boolean
  onSpeedChange: (speed: number) => void
  onDragStart: () => void
  onDragEnd: () => void
}

function valueText(speed: number, limit: number): string {
  const words = speedWords(speed, limit)
  return speed === 0 ? 'Stopped' : `${words.word}, ${words.percent} percent`
}

/**
 * The throttle, like the lever on a real controller: push the handle up to go faster and pull it
 * down to slow, or tap a notch beside it, from Stop to Brisk. Works by touch, mouse, keyboard and
 * screen reader through React Aria.
 */
export default function ThrottleLever({
  speed,
  limit,
  disabled,
  onSpeedChange,
  onDragStart,
  onDragEnd,
}: ThrottleLeverProps) {
  const track = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const numberFormatter = useNumberFormatter()
  const top = Math.max(1, limit)
  const shown = Math.min(speed, top)
  const props = {
    'aria-label': 'Throttle',
    orientation: 'vertical' as const,
    value: shown,
    minValue: 0,
    maxValue: top,
    isDisabled: disabled,
    onChange: (next: number | number[]) =>
      onSpeedChange(Array.isArray(next) ? next[0] : next),
  }
  const state = useSliderState({ ...props, numberFormatter })
  const { groupProps, trackProps } = useSlider(props, state, track)
  const { thumbProps, inputProps, isDragging } = useSliderThumb(
    { index: 0, trackRef: track, inputRef: input, isDisabled: disabled },
    state
  )
  const { focusProps, isFocusVisible } = useFocusRing()
  const drags = useRef({ onDragStart, onDragEnd })
  drags.current = { onDragStart, onDragEnd }
  const wasDragging = useRef(false)

  useEffect(() => {
    if (isDragging === wasDragging.current) return
    wasDragging.current = isDragging
    if (isDragging) drags.current.onDragStart()
    else drags.current.onDragEnd()
  }, [isDragging])

  return (
    <div
      className="throttle"
      data-disabled={disabled || undefined}
      data-dragging={isDragging || undefined}
      style={{ '--lever': sliderFraction(shown, 0, top) } as CSSProperties}
      {...groupProps}
    >
      <ol className="throttle-notches" aria-label="Speeds">
        {speedNotches(top)
          .reverse()
          .map((notch) => (
            <li
              key={notch.word}
              style={
                {
                  '--notch': sliderFraction(notch.speed, 0, top),
                } as CSSProperties
              }
            >
              <button
                type="button"
                className="throttle-notch"
                data-reached={shown >= notch.speed || undefined}
                disabled={disabled}
                onClick={() => onSpeedChange(notch.speed)}
              >
                {notch.word}
              </button>
            </li>
          ))}
      </ol>
      <div className="throttle-slot">
        <div ref={track} className="throttle-track" {...trackProps}>
          <div className="throttle-glow" />
          <div
            className="throttle-handle"
            data-focus-visible={isFocusVisible || undefined}
            {...thumbProps}
            style={{}}
          >
            <VisuallyHidden>
              <input
                ref={input}
                {...mergeProps(inputProps, focusProps, {
                  'aria-valuetext': valueText(shown, top),
                })}
              />
            </VisuallyHidden>
          </div>
        </div>
      </div>
    </div>
  )
}
