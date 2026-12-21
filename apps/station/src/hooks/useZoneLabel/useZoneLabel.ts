/* SPDX-License-Identifier: GPL-3.0-or-later */
import zoneLabel from '../../utils/zoneLabel'
import useGateway from '../useGateway'
import useTrainConfig from '../useTrainConfig'

/**
 * The gateway's time zone as a short label such as `EST`, or an empty string before it knows the
 * time.
 */
export default function useZoneLabel(): string {
  const time = useGateway((state) => state.status?.system.time ?? null)
  const config = useTrainConfig()
  if (!time) return ''
  return zoneLabel(time, Date.now(), config?.schedule.time_zone)
}
