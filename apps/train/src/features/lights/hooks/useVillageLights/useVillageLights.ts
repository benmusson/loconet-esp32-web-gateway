/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useMutation, useMutationState } from '@tanstack/react-query'

import useLightsSettings from '../../../../hooks/useLightsSettings'
import useTrain from '../../../../hooks/useTrain'
import shownHouses from '../../utils/shownHouses'
import {
  HOUSE_KEY,
  type HouseChange,
  houseMutation,
  VILLAGE_KEY,
  villageMutation,
} from '../../utils/switchMutations'

/** A house with its own lights, as the app shows it. */
export interface LitHouse {
  number: number
  name: string
  building: string | null
  on: boolean
}

/** The village's lights and how to switch them. */
export interface VillageLights {
  enabled: boolean
  connected: boolean
  on: boolean
  houses: LitHouse[]
  switchVillage: (on: boolean) => void
  switchHouse: (house: number, on: boolean) => void
}

/**
 * The village's lights: whether the lights board is in use, the village switch and each house's switch. A change
 * shows at once and goes back to what the gateway reports if it fails.
 */
export default function useVillageLights(): VillageLights {
  const config = useLightsSettings().data?.config
  const status = useTrain((state) => state.lights)
  const village = useMutation(villageMutation())
  const house = useMutation(houseMutation())
  const villagePending = useMutationState({
    filters: { mutationKey: VILLAGE_KEY, status: 'pending' },
    select: (mutation) => mutation.state.variables as boolean,
  })
  const housePending = useMutationState({
    filters: { mutationKey: HOUSE_KEY, status: 'pending' },
    select: (mutation) => mutation.state.variables as HouseChange,
  })
  const houses = config?.houses ?? []
  const shown = shownHouses(houses.length, status?.houses ?? [], housePending)
  return {
    enabled: config?.wled.enabled ?? false,
    connected: status?.connected ?? false,
    on: villagePending.at(-1) ?? status?.on ?? true,
    houses: houses.map(({ name, building }, index) => ({
      number: index + 1,
      name,
      building,
      on: shown[index],
    })),
    switchVillage: village.mutate,
    switchHouse: (number, on) => house.mutate({ house: number, on }),
  }
}
