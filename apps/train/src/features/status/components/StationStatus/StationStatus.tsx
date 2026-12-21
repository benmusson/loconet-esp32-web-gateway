/* SPDX-License-Identifier: GPL-3.0-or-later */
import { FadeSwap, GlassPanel } from '@loconet-web-gateway/ui'
import type { ReactNode } from 'react'

import placeSize from '../../utils/placeSize'
import type { StatusFace } from '../../utils/statusFace'
import './stationStatus.css'

export interface StationStatusProps {
  face: Omit<StatusFace, 'countdown'>
  progress: number | null
  countdown?: ReactNode
  accessory?: ReactNode
  busy?: boolean
}

/**
 * The live status on frosted glass, readable from across the room: a small label, the place in
 * large type with the countdown beside it while boarding, one supporting line, and a slim bar
 * from one station to the next. Each line cross-fades when it changes.
 */
export default function StationStatus({
  face,
  progress,
  countdown,
  accessory,
  busy = false,
}: StationStatusProps) {
  const { label, place, detail, tone } = face
  return (
    <GlassPanel
      as="section"
      className="station-status"
      data-tone={tone}
      aria-label="Status"
      aria-busy={busy || undefined}
    >
      <p className="visually-hidden" aria-live="polite">
        {`${label} ${place}.${detail ? ` ${detail}.` : ''}`}
      </p>
      <div className="station-status-head" aria-hidden>
        <FadeSwap swapKey={label} className="station-status-label">
          {label}
        </FadeSwap>
      </div>
      {accessory && <div className="station-status-accessory">{accessory}</div>}
      <div className="station-status-main" aria-hidden>
        <span className="station-status-place" data-size={placeSize(place)}>
          <FadeSwap swapKey={place}>{place}</FadeSwap>
        </span>
        {countdown}
      </div>
      <FadeSwap swapKey={detail ?? ''} className="station-status-detail">
        <span aria-hidden>{detail}</span>
      </FadeSwap>
      <div
        className="station-status-track"
        data-shown={progress !== null || undefined}
        aria-hidden
      >
        <span
          className="station-status-progress"
          style={{ transform: `scaleX(${progress ?? 0})` }}
        />
      </div>
    </GlassPanel>
  )
}
