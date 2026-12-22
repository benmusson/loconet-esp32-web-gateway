/* SPDX-License-Identifier: GPL-3.0-or-later */
import { IconKey } from '@loconet-web-gateway/ui'

import type { VillageLights } from '../../hooks/useVillageLights'

export interface VillageLightsKeyProps {
  lights: VillageLights
}

/**
 * The key that lights the whole village or puts it dark, beside the train's keys. Buildings switched off one by one
 * stay off when the village comes on.
 */
export default function VillageLightsKey({ lights }: VillageLightsKeyProps) {
  return (
    <IconKey
      icon="house"
      label="Village lights"
      on={lights.on}
      onChange={lights.switchVillage}
    />
  )
}
