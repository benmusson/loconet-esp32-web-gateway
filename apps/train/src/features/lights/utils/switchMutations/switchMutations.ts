/* SPDX-License-Identifier: GPL-3.0-or-later */
import { mutationOptions } from '@tanstack/react-query'

import { switchHouse, switchVillage } from '../../../../store'

/** The mutation key of every change to the village switch. */
export const VILLAGE_KEY = ['lights', 'village'] as const

/** The mutation key of every change to a house's switch. */
export const HOUSE_KEY = ['lights', 'house'] as const

/** A house's switch turned on or off; houses count from 1. */
export interface HouseChange {
  house: number
  on: boolean
}

/** Mutation options that switch the whole village, one change at a time. */
export const villageMutation = () =>
  mutationOptions({
    mutationKey: VILLAGE_KEY,
    scope: { id: 'lights-village' },
    mutationFn: (on: boolean) => switchVillage(on),
  })

/** Mutation options that switch one house, one change at a time across all houses. */
export const houseMutation = () =>
  mutationOptions({
    mutationKey: HOUSE_KEY,
    scope: { id: 'lights-houses' },
    mutationFn: ({ house, on }: HouseChange) => switchHouse(house, on),
  })
