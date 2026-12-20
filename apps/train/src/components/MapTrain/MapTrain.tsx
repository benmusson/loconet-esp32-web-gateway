import type { TrainConfig } from '@loconet-gateway/api'
import { type CSSProperties, useEffect, useRef } from 'react'
import useReducedMotion from '../../hooks/useReducedMotion'
import { trainStore } from '../../store'
import chaseFraction from '../../utils/chaseFraction'
import isMoving from '../../utils/isMoving'
import trackPoint, {
  type TrackGeometry,
  trackLength,
} from '../../utils/trackPoint'
import type { TrainSound } from '../../utils/trainSound'
import zoneProgress from '../../utils/zoneProgress'
import zoneSpan from '../../utils/zoneSpan'
import zoneTravelMs from '../../utils/zoneTravelMs'
import { TUNNEL_MASK_ID } from '../MapTunnelMask'

const CARS = [0, 29, 56, 89]

function targetFraction(config: TrainConfig, reduced: boolean): number | null {
  const { train, trainAt, zoneEntries } = trainStore.getState()
  if (!train || train.zone === null) return null
  const zone = config.zones[train.zone - 1]
  if (!zone) return null
  const span = zoneSpan(train.zone, config.zones.length)
  if (reduced) return span.center
  const now = Date.now()
  const enteredAt =
    zoneEntries.findLast((entry) => entry.zone === train.zone)?.at ??
    trainAt ??
    now
  const live = isMoving(train) || train.state === 'dwelling'
  const elapsedMs = (live ? now : (trainAt ?? now)) - enteredAt
  const progress = zoneProgress({
    train,
    zone,
    travelMs: zoneTravelMs(zoneEntries, train.zone, config),
    elapsedMs,
  })
  return span.start + (span.end - span.start) * progress
}

function isHalted(): boolean {
  const { train, power } = trainStore.getState()
  const powerGone = power.state === 'off' || power.state === 'emergency_stop'
  return powerGone || train?.state === 'stalled'
}

function place(
  element: SVGGElement | null,
  fraction: number,
  geometry: TrackGeometry
) {
  const point = trackPoint(fraction, geometry)
  element?.setAttribute(
    'transform',
    `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)}) rotate(${point.angle.toFixed(1)})`
  )
}

/**
 * The train on the map: a steam engine with its tender and two carriages, gliding along the track
 * between sensor reports and standing still where it was when the power goes or it stalls, with
 * a soft headlamp when the lights are on, steam while it moves (more of it the faster it goes),
 * and rings or a puff while the bell or whistle is held. Drawn outside React's render loop so the
 * animation stays smooth and cheap. It disappears inside tunnels.
 */
export default function MapTrain({
  config,
  geometry,
  lightsOn,
  moving,
  stalled,
  sound,
  pace,
  masked,
}: {
  config: TrainConfig
  geometry: TrackGeometry
  lightsOn: boolean
  moving: boolean
  stalled: boolean
  sound: TrainSound | null
  pace: number
  masked: boolean
}) {
  const group = useRef<SVGGElement>(null)
  const parts = useRef<(SVGGElement | null)[]>([])
  const smoke = useRef<SVGGElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const length = trackLength(geometry)
    let shown: number | null = null
    let last = performance.now()
    let frame = 0
    const draw = (time: number) => {
      const target = targetFraction(config, reduced)
      group.current?.setAttribute(
        'visibility',
        target === null ? 'hidden' : 'visible'
      )
      if (target !== null) {
        shown =
          shown === null || reduced
            ? target
            : isHalted()
              ? shown
              : chaseFraction(shown, target, time - last)
        CARS.forEach((offset, index) => {
          place(
            parts.current[index],
            (shown as number) - offset / length,
            geometry
          )
        })
        const front = trackPoint((shown as number) + 13 / length, geometry)
        smoke.current?.setAttribute(
          'transform',
          `translate(${front.x.toFixed(1)} ${front.y.toFixed(1)})`
        )
      }
      last = time
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [config, geometry, reduced])

  return (
    <g
      ref={group}
      className="map-train"
      data-lights={lightsOn || undefined}
      data-moving={moving || undefined}
      data-stalled={stalled || undefined}
      mask={masked ? `url(#${TUNNEL_MASK_ID})` : undefined}
      visibility="hidden"
      aria-hidden
    >
      {[3, 2].map((index) => (
        <g
          key={index}
          ref={(element) => {
            parts.current[index] = element
          }}
        >
          <rect
            className="map-carriage"
            x="-15"
            y="-8"
            width="30"
            height="16"
            rx="3"
          />
          <rect
            className="map-carriage-roof"
            x="-13"
            y="-5.5"
            width="26"
            height="11"
            rx="2.5"
          />
          <path className="map-carriage-line" d="M-14 -6.5H14M-14 6.5H14" />
        </g>
      ))}
      <g
        ref={(element) => {
          parts.current[1] = element
        }}
      >
        <rect
          className="map-tender"
          x="-11"
          y="-8"
          width="22"
          height="16"
          rx="2.5"
        />
        <rect
          className="map-coal"
          x="-8"
          y="-5.5"
          width="16"
          height="11"
          rx="2.5"
        />
      </g>
      <g
        ref={(element) => {
          parts.current[0] = element
        }}
      >
        <ellipse
          className="map-train-beam"
          cx="32"
          cy="0"
          rx="16"
          ry="9"
          fill="url(#map-headlamp)"
        />
        <rect
          className="map-loco-cab"
          x="-17"
          y="-8.5"
          width="12"
          height="17"
          rx="2"
        />
        <rect
          className="map-loco"
          x="-6"
          y="-6.5"
          width="24"
          height="13"
          rx="6.5"
        />
        <path className="map-loco-band" d="M1 -6.4V6.4M9 -6.4V6.4" />
        <circle className="map-loco-dome" cx="5" cy="0" r="2.8" />
        <circle className="map-loco-chimney" cx="13" cy="0" r="3.1" />
        <rect
          className="map-buffer"
          x="18"
          y="-8"
          width="2.8"
          height="16"
          rx="1"
        />
        <circle className="map-loco-lamp" cx="20.5" cy="0" r="2" />
      </g>
      <g
        ref={smoke}
        className="map-smoke"
        style={{ '--steam': (0.7 + pace * 0.8).toFixed(2) } as CSSProperties}
      >
        <circle className="map-puff" r="3" />
        <circle className="map-puff map-puff-2" r="3" />
        <circle className="map-puff map-puff-3" r="3" />
        <circle className="map-stall-ring" r="16" />
        <g className="map-sound" data-sound={sound ?? undefined}>
          <circle className="map-sound-ring" r="7" />
          <circle className="map-sound-ring map-sound-ring-late" r="7" />
          <circle className="map-sound-steam" r="4" />
          <circle className="map-sound-steam map-sound-steam-late" r="4" />
        </g>
      </g>
    </g>
  )
}
