import type { TrainConfig } from '@loconet-gateway/api'

/**
 * The configuration for the off season: the daily show turned off, everything else kept.
 * @param config The configuration in use.
 */
export default function packedUp(config: TrainConfig): TrainConfig {
  return { ...config, schedule: { ...config.schedule, enabled: false } }
}
