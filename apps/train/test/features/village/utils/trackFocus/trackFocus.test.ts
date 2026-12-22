/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import chainPieces from '../../../../../src/features/track/utils/chainPieces'
import fitPieces from '../../../../../src/features/track/utils/fitPieces'
import trackGeometry from '../../../../../src/features/track/utils/trackGeometry'
import mapCamera from '../../../../../src/features/village/utils/mapCamera'
import placeZones from '../../../../../src/features/village/utils/placeZones'
import {
  grownBoard,
  growPoint,
  MOST_SIGN_BOOST,
} from '../../../../../src/features/village/utils/signRoom'
import trackFocus from '../../../../../src/features/village/utils/trackFocus'
import peanut from '../../../track/utils/fitPieces/peanutStroke.json'

const PHONE = { width: 375, height: 520 }
const INSETS = { top: 150, right: 0, bottom: 0, left: 0 }

describe('trackFocus', () => {
  it('frames the whole peanut and its station boards on a phone', () => {
    const track = fitPieces(peanut)
    if (!track) throw new Error('the peanut must fit')
    const geometry = trackGeometry({ pieces: chainPieces(track), zones: [] })
    const placed = placeZones(trainConfig().zones, geometry, 1, [])
    const view = mapCamera(PHONE, INSETS, trackFocus(geometry, placed.zones))
    const scale = PHONE.height / view.height
    const clear = {
      left: view.x + INSETS.left / scale,
      top: view.y + INSETS.top / scale,
      right: view.x + view.width - INSETS.right / scale,
      bottom: view.y + view.height - INSETS.bottom / scale,
    }
    const inside = (x: number, y: number) =>
      x >= clear.left - 0.01 &&
      x <= clear.right + 0.01 &&
      y >= clear.top - 0.01 &&
      y <= clear.bottom + 0.01
    for (const point of geometry.points) {
      expect(inside(point.x, point.y)).toBe(true)
    }
    const stations = placed.zones.filter(({ zone }) => zone.station)
    expect(stations.length).toBeGreaterThan(0)
    for (const { label, scenery, room } of stations) {
      const board = grownBoard(
        {
          box: {
            ...scenery.plaque,
            halfWidth: label.width / 2,
            halfHeight: label.height / 2,
          },
          grow: growPoint(scenery.grow),
        },
        Math.min(room, MOST_SIGN_BOOST)
      )
      expect(
        inside(board.x - board.halfWidth, board.y - board.halfHeight)
      ).toBe(true)
      expect(
        inside(board.x + board.halfWidth, board.y + board.halfHeight)
      ).toBe(true)
    }
  })
})
