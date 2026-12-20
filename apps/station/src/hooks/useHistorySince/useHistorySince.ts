import formatTimeOfDay from '../../utils/formatTimeOfDay'
import useGateway from '../useGateway'

/**
 * When the zone and lap history starts, such as `04:32`, or null before the first snapshot.
 */
export default function useHistorySince(): string | null {
  const since = useGateway((state) => state.historySince)
  return since === null ? null : formatTimeOfDay(since)
}
