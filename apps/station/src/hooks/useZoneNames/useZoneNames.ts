import { useResource } from '@esp32-web/ui'
import { useMemo } from 'react'

import { trainSettingsResource } from '../../store'
import zonesBySensor, { type NumberedZone } from '../../utils/zonesBySensor'

/**
 * The Christmas Train's zones keyed by sensor address, empty until the train settings load.
 */
export default function useZoneNames(): Map<number, NumberedZone> {
  const { data } = useResource(trainSettingsResource)
  return useMemo(() => zonesBySensor(data?.config.zones ?? []), [data])
}
