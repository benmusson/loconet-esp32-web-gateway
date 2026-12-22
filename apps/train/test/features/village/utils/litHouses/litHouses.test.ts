/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import litHouses from '../../../../../src/features/village/utils/litHouses'
import type { PlacedSprite } from '../../../../../src/features/village/utils/villageSprites'

const box = { x: 10, y: 20, halfWidth: 5, halfHeight: 8 }

const sprite = (building: string | null): PlacedSprite => ({
  key: `shop-${building}`,
  kind: 'shop',
  x: 10,
  y: 28,
  scale: 1,
  tint: 0,
  box,
  building,
})

const houses = [
  { number: 1, name: 'Bakery', building: 'back-1', on: true },
  { number: 2, name: 'Inn', building: 'back-9', on: true },
  { number: 3, name: 'Mill', building: null, on: true },
  { number: 4, name: 'Shop', building: 'back-2', on: false },
]

describe('litHouses', () => {
  it('lights houses drawn on the map while they and the village are on', () => {
    const lit = litHouses({ enabled: true, on: true, houses }, [
      sprite('back-1'),
      sprite('back-2'),
      sprite(null),
    ])
    expect([...lit.byBuilding]).toEqual([
      ['back-1', true],
      ['back-2', false],
    ])
    expect(lit.houses).toEqual([
      { number: 1, name: 'Bakery', lit: true, box },
      { number: 4, name: 'Shop', lit: false, box },
    ])
  })
  it('puts every house dark while the village is off', () => {
    const lit = litHouses({ enabled: true, on: false, houses }, [
      sprite('back-1'),
    ])
    expect(lit.byBuilding.get('back-1')).toBe(false)
  })
  it('shows nothing while the lights board is not in use', () => {
    const lit = litHouses({ enabled: false, on: true, houses }, [
      sprite('back-1'),
    ])
    expect(lit.houses).toEqual([])
  })
})
