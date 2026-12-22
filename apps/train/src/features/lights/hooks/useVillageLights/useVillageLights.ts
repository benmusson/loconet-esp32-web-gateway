/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'
import { useMutation, useMutationState } from '@tanstack/react-query'

import useLightsSettings from '../../../../hooks/useLightsSettings'
import useTrain from '../../../../hooks/useTrain'
import useVillageSettings from '../../../../hooks/useVillageSettings'
import buildingName from '../../../village/utils/buildingName'
import shownHouses from '../../utils/shownHouses'
import {
  HOUSE_KEY,
  type HouseChange,
  houseMutation,
  VILLAGE_KEY,
  villageMutation,
} from '../../utils/switchMutations'

/** A building with its own lights, as the app shows it. */
export interface LitHouse {
  building: number
  name: string
  on: boolean
}

/** The village's lights and how to switch them. */
export interface VillageLights {
  enabled: boolean
  connected: boolean
  on: boolean
  houses: LitHouse[]
  switchVillage: (on: boolean) => void
  switchHouse: (building: number, on: boolean) => void
}

const NO_BUILDINGS: VillageBuilding[] = []

/**
 * The village's lights: whether the lights board is in use, the village switch and the switch of each saved building
 * with lights. A change shows at once and goes back to what the gateway reports if it fails.
 */
export default function useVillageLights(): VillageLights {
  const board = useLightsSettings().data?.config
  const village = useVillageSettings().data
  const status = useTrain((state) => state.lights)
  const switchVillage = useMutation(villageMutation())
  const switchHouse = useMutation(houseMutation())
  const villagePending = useMutationState({
    filters: { mutationKey: VILLAGE_KEY, status: 'pending' },
    select: (mutation) => mutation.state.variables as boolean,
  })
  const housePending = useMutationState({
    filters: { mutationKey: HOUSE_KEY, status: 'pending' },
    select: (mutation) => mutation.state.variables as HouseChange,
  })
  const lit = (village?.saved ? village.config.buildings : NO_BUILDINGS).filter(
    ({ lights }) => lights !== null
  )
  const shown = shownHouses(
    lit.map(({ id }) => id),
    status?.houses ?? [],
    housePending
  )
  return {
    enabled: board?.wled.enabled ?? false,
    connected: status?.connected ?? false,
    on: villagePending.at(-1) ?? status?.on ?? true,
    houses: lit.map((building, index) => ({
      building: building.id,
      name: buildingName(building),
      on: shown[index],
    })),
    switchVillage: switchVillage.mutate,
    switchHouse: (building, on) => switchHouse.mutate({ building, on }),
  }
}
