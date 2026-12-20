import type { TrainConfig } from '@loconet-gateway/api'

/**
 * The name of a zone, or `zone N` when the configuration has no zone with that number.
 * @param config The train configuration.
 * @param zone A zone number, counted from 1.
 */
export default function zoneName(config: TrainConfig, zone: number): string {
  return config.zones[zone - 1]?.name ?? `zone ${zone}`
}
