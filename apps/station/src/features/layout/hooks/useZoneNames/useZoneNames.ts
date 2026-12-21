/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useMemo } from 'react'
import useTrainConfig from '../../../../hooks/useTrainConfig'
import zonesBySensor, {
  type NumberedZone,
} from '../../../../utils/zonesBySensor'

/**
 * The Christmas Train's zones keyed by sensor address, empty until the train settings load.
 */
export default function useZoneNames(): Map<number, NumberedZone> {
  const config = useTrainConfig()
  return useMemo(() => zonesBySensor(config?.zones ?? []), [config])
}
