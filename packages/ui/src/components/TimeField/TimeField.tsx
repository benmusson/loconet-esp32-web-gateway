/* SPDX-License-Identifier: GPL-3.0-or-later */
import useMediaQuery from '../../hooks/useMediaQuery'
import { FINE_POINTER_QUERY } from '../../utils/mediaQueries'
import NativeTimeField from './NativeTimeField'
import SegmentedTimeField from './SegmentedTimeField'
import './timeField.css'

export interface TimeFieldProps {
  label: string
  value: string
  invalid?: boolean
  className?: string
  onChange: (value: string) => void
}

/**
 * A time of day as `HH:MM`, shown the way people read times where they are. On a touch screen a
 * tap opens the system's own time picker; with a mouse or trackpad the hours, minutes and AM/PM
 * are typed or stepped with the arrow keys, through React Aria.
 */
export default function TimeField(props: TimeFieldProps) {
  const fine = useMediaQuery(FINE_POINTER_QUERY)
  return fine ? (
    <SegmentedTimeField {...props} />
  ) : (
    <NativeTimeField {...props} />
  )
}
