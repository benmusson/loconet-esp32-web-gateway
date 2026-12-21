/* SPDX-License-Identifier: GPL-3.0-or-later */
import './progress.css'

export interface ProgressProps {
  value: number
  'aria-label': string
}

/**
 * A progress bar for a fraction from 0 to 1.
 */
export default function Progress({ value, ...aria }: ProgressProps) {
  return <progress className="ui-progress" value={value} max={1} {...aria} />
}
