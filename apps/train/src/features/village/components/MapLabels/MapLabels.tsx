/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type RefObject, useLayoutEffect } from 'react'
import type { MapBox } from '../../utils/mapBox'
import type { ZoneLayout } from '../../utils/placeZones'
import MapPlaque from '../MapPlaque'
import MapStationSign from '../MapStationSign'

export interface LabelPart {
  element: HTMLElement | null
  box: MapBox
}

export interface MapLabelsProps {
  zones: (ZoneLayout & { current: boolean; next: boolean })[]
  parts: RefObject<LabelPart[]>
}

const PLAQUE_HEIGHT = 17
const SIGN_HEIGHT = 34
const SIDES = 2

/**
 * The zones' names over the map, in its own units: a running-in board for each station and a
 * nameplate for every other zone. Drawn in HTML so the camera can keep them whole on screen and
 * show only the station boards, larger, while the whole village is small.
 */
export default function MapLabels({ zones, parts }: MapLabelsProps) {
  useLayoutEffect(() => {
    parts.current.length = zones.length
  })
  return (
    <>
      {zones.map(
        ({ zone, number, label, scenery, room, current, next }, index) => {
          const width = label.width + SIDES * label.scale
          const height =
            (zone.station ? SIGN_HEIGHT : PLAQUE_HEIGHT) * label.scale
          const Sign = zone.station ? MapStationSign : MapPlaque
          const box: MapBox = {
            ...scenery.plaque,
            halfWidth: width / 2,
            halfHeight: height / 2,
          }
          return (
            <div
              key={number}
              ref={(element) => {
                parts.current[index] = { element, box }
              }}
              className="map-label"
              data-kind={zone.station ? 'station' : 'plaque'}
              style={{ left: scenery.plaque.x, top: scenery.plaque.y }}
            >
              <div
                className="map-label-lift"
                style={{
                  left: -width / 2,
                  top: -height / 2,
                  width,
                  height,
                  transformOrigin: scenery.grow,
                  ['--map-sign-room' as string]: room,
                }}
              >
                <Sign {...label} current={current} next={next} />
              </div>
            </div>
          )
        }
      )}
    </>
  )
}
