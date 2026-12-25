/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type CSSProperties, type ReactNode, useId } from 'react'

import './usageBar.css'

/** A line across the bar at a value, such as the most ever used. */
export interface UsageMark {
  at: number
  label: string
}

export interface UsageBarProps {
  label: ReactNode
  used: number
  total: number
  value: string
  detail?: ReactNode
  mark?: UsageMark
  stripe?: { from: number; size: number }
}

const fraction = (part: number, whole: number) =>
  whole > 0 ? Math.min(1, Math.max(0, part / whole)) : 0

const percent = (part: number, whole: number) =>
  `${(fraction(part, whole) * 100).toFixed(2)}%`

/**
 * A horizontal bar of what is used out of a total, with its numbers beside it, a line at a mark and a striped stretch
 * of the free part. The numbers and the detail say everything the colours do.
 */
export default function UsageBar({
  label,
  used,
  total,
  value,
  detail,
  mark,
  stripe,
}: UsageBarProps) {
  const labelId = useId()
  const style = {
    '--usage-fill': percent(used, total),
    '--usage-mark': mark ? percent(mark.at, total) : undefined,
    '--usage-stripe-from': stripe ? percent(stripe.from, total) : undefined,
    '--usage-stripe-size': stripe ? percent(stripe.size, total) : undefined,
  } as CSSProperties
  return (
    <div className="usage-bar" style={style}>
      <div className="usage-bar-head">
        <span className="usage-bar-label" id={labelId}>
          {label}
        </span>
        <span className="usage-bar-value">{value}</span>
      </div>
      <meter
        className="visually-hidden"
        aria-labelledby={labelId}
        min={0}
        max={total}
        value={Math.min(used, total)}
        aria-valuetext={value}
      >
        {value}
      </meter>
      <div className="usage-bar-track" aria-hidden="true">
        <span className="usage-bar-fill" />
        {stripe && <span className="usage-bar-stripe" />}
        {mark && <span className="usage-bar-mark" title={mark.label} />}
      </div>
      {detail && <p className="usage-bar-detail">{detail}</p>}
    </div>
  )
}
