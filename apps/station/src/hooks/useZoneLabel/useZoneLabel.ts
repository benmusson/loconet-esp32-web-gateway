import { useResource } from '@esp32-web/ui'

import { trainSettingsResource } from '../../store'
import zoneLabel from '../../utils/zoneLabel'
import useGateway from '../useGateway'

/**
 * The gateway's time zone as a short label such as `EST`, or an empty string before it knows the
 * time.
 */
export default function useZoneLabel(): string {
  const time = useGateway((state) => state.status?.system.time ?? null)
  const settings = useResource(trainSettingsResource)
  if (!time) return ''
  return zoneLabel(time, Date.now(), settings.data?.config.schedule.time_zone)
}
