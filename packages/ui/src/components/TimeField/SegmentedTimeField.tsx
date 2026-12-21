/* SPDX-License-Identifier: GPL-3.0-or-later */
import { parseTime } from '@internationalized/date'
import { useMemo, useRef } from 'react'
import { useDateSegment, useLocale, useTimeField } from 'react-aria'
import {
  type DateFieldState,
  type DateSegment,
  useTimeFieldState,
} from 'react-stately'

import classNames from '../../utils/classNames'
import type { TimeFieldProps } from './TimeField'

function segmentKey(segment: DateSegment): string {
  return segment.type === 'literal' ? `literal${segment.text}` : segment.type
}

function TimeSegment({
  segment,
  state,
}: {
  segment: DateSegment
  state: DateFieldState
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const { segmentProps } = useDateSegment(segment, state, ref)
  return (
    <span
      {...segmentProps}
      ref={ref}
      className="ui-time-segment"
      data-literal={segment.type === 'literal' || undefined}
      data-placeholder={segment.isPlaceholder || undefined}
    >
      {segment.text}
    </span>
  )
}

/**
 * The time in segments for a mouse and keyboard: click a segment and type, or step it with the
 * arrow keys.
 */
export default function SegmentedTimeField({
  label,
  value,
  invalid,
  className,
  onChange,
}: TimeFieldProps) {
  const { locale } = useLocale()
  const ref = useRef<HTMLDivElement>(null)
  const time = useMemo(() => (value ? parseTime(value) : null), [value])
  const props = {
    'aria-label': label,
    value: time,
    granularity: 'minute' as const,
    isInvalid: invalid,
    onChange: (changed: typeof time) => {
      if (changed) onChange(changed.toString().slice(0, 5))
    },
  }
  const state = useTimeFieldState({ ...props, locale })
  const { fieldProps } = useTimeField(props, state, ref)
  return (
    <div
      {...fieldProps}
      ref={ref}
      className={classNames('ui-time-field', className)}
      data-segmented
      data-invalid={invalid || undefined}
    >
      {state.segments.map((segment) => (
        <TimeSegment
          key={segmentKey(segment)}
          segment={segment}
          state={state}
        />
      ))}
    </div>
  )
}
