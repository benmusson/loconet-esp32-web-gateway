/* SPDX-License-Identifier: GPL-3.0-or-later */
import { VillageStyle } from '@loconet-web-gateway/api'

/** How a style of building is named and how much room it takes, standing on its base at full size. */
export interface StyleLook {
  label: string
  width: number
  height: number
}

/** Each style of building the map draws, with its name and size. */
export const VILLAGE_STYLES: Record<VillageStyle, StyleLook> = {
  shop: { label: 'Shop', width: 22, height: 38 },
  timbered: { label: 'Timbered house', width: 26, height: 36 },
  terrace: { label: 'Terrace', width: 36, height: 34 },
  cottage: { label: 'Cottage', width: 28, height: 31 },
  townhouse: { label: 'Townhouse', width: 22, height: 39 },
  inn: { label: 'Inn', width: 42, height: 32 },
  church: { label: 'Church', width: 34, height: 49 },
  bakery: { label: 'Bakery', width: 40, height: 34 },
  toyshop: { label: 'Toy shop', width: 34, height: 35 },
  tower: { label: 'Clock tower', width: 17, height: 47 },
}

/** The styles in the order the picker shows them. */
export const STYLE_ORDER: readonly VillageStyle[] = VillageStyle.anyOf.map(
  (literal) => literal.const
)
