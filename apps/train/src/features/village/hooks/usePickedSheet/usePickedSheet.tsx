/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageConfig, VillageScenery } from '@loconet-web-gateway/api'
import type { ReactNode } from 'react'

import useTrain from '../../../../hooks/useTrain'
import newLights from '../../../lights/utils/newLights'
import PieceSheet, {
  type PieceChange,
} from '../../../track/components/PieceSheet'
import type { TrackPieces } from '../../../track/hooks/useTrackPieces'
import joinedGroup from '../../../track/utils/joinedGroup'
import BuildingSheet from '../../components/BuildingSheet'
import ScenerySheet, { type SceneryChange } from '../../components/ScenerySheet'
import type { LayoutPick } from '../../utils/layoutHit'
import type { SceneryEditor } from '../useSceneryEditor'
import type { VillageEditor } from '../useVillageEditor'

/** What the sheet of the thing picked needs: the editors, the sheet's place, and what to call. */
export interface PickedSheetInput {
  picked: LayoutPick | null
  shown: VillageConfig | null
  named: number | null
  buildings: VillageEditor
  scenery: SceneryEditor
  track: TrackPieces
  wholeTrack: boolean
  sheet: {
    detents: number[]
    detent: number
    container: HTMLElement | null
    onDetentChange: (detent: number) => void
  }
  onPick: (picked: LayoutPick | null) => void
  onWholeTrack: (on: boolean) => void
  say: (text: string) => void
}

const TURN_STEP = 15
const SIZE_STEP = 10
const SMALLEST = 50
const LARGEST = 150

const resized = (piece: VillageScenery, step: number): VillageScenery => ({
  ...piece,
  size: Math.min(LARGEST, Math.max(SMALLEST, piece.size + step)),
})

/**
 * The sheet of whatever is picked on the layout: a building's name, style and lights; a piece of scenery's size,
 * mirror, copy and removal; or a piece of track's turns, numbers and removal, its values following what is shown as it
 * is dragged. Null when nothing is picked.
 * @param input The editors, what is picked, the sheet's place and what to call.
 */
export default function usePickedSheet({
  picked,
  shown,
  named,
  buildings,
  scenery,
  track,
  wholeTrack,
  sheet,
  onPick,
  onWholeTrack,
  say,
}: PickedSheetInput): ReactNode {
  const connected = useTrain((state) => state.lights?.connected ?? false)
  const done = () => onPick(null)
  if (!shown) return null

  if (picked?.kind === 'building') {
    const index = shown.buildings.findIndex(({ id }) => id === picked.id)
    const current = shown.buildings[index]
    if (!current) return null
    return (
      <BuildingSheet
        {...sheet}
        building={current}
        index={index}
        errors={buildings.errors}
        findable={
          connected &&
          !buildings.unsaved &&
          Object.keys(buildings.errors).length === 0
        }
        focusName={named === current.id}
        onChange={buildings.update}
        onEnableLights={(on) =>
          buildings.update({
            ...current,
            lights: on ? newLights(buildings.buildings) : null,
          })
        }
        onRemove={() => {
          buildings.remove(current.id)
          done()
        }}
        onDone={done}
      />
    )
  }

  if (picked?.kind === 'scenery') {
    const current = shown.scenery[picked.index]
    if (!current) return null
    const change = (what: SceneryChange) => {
      if (what === 'remove') {
        scenery.remove(picked.index)
        done()
      } else if (what === 'copy') {
        const copied = scenery.copy(picked.index)
        if (copied < 0) say('The village has all the scenery it can hold.')
        else onPick({ kind: 'scenery', index: copied })
      } else if (what === 'mirror') {
        scenery.update(picked.index, { ...current, mirror: !current.mirror })
      } else {
        const step = what === 'bigger' ? SIZE_STEP : -SIZE_STEP
        scenery.update(picked.index, resized(current, step))
      }
    }
    return (
      <ScenerySheet
        {...sheet}
        piece={current}
        onChange={change}
        onDone={done}
      />
    )
  }

  if (picked?.kind === 'piece') {
    const current = shown.track.pieces[picked.index]
    if (!current) return null
    const change = (what: PieceChange) => {
      if (what === 'remove') {
        track.remove(picked.index)
        done()
      } else if (what === 'flip') {
        track.flip(picked.index)
      } else {
        track.turn(picked.index, what === 'left' ? -TURN_STEP : TURN_STEP)
      }
    }
    return (
      <PieceSheet
        {...sheet}
        piece={current}
        joined={joinedGroup(track.pieces, picked.index).length > 1}
        wholeTrack={wholeTrack}
        onChange={change}
        onNumbers={(next) => track.update(picked.index, next)}
        onWholeTrack={onWholeTrack}
        onDone={done}
      />
    )
  }
  return null
}
