import type { PageId } from '../../components/App/pages'
import trainStateLook from '../../utils/trainStateLook'
import useGateway from '../useGateway'

/**
 * A short live note for some pages in the navigation: locos driven, sensors on and the train's
 * state.
 */
export default function useNavCounts(): Partial<Record<PageId, string>> {
  const throttles = useGateway((state) => Object.keys(state.throttles).length)
  const sensorsOn = useGateway(
    (state) =>
      Object.values(state.sensors).filter((sensor) => sensor.state === 'on')
        .length
  )
  const train = useGateway((state) => state.train?.state)
  const power = useGateway((state) => state.power.state)
  return {
    throttles: throttles > 0 ? String(throttles) : undefined,
    layout: sensorsOn > 0 ? `${sensorsOn} on` : undefined,
    train: train ? trainStateLook(train, power).label : undefined,
  }
}
