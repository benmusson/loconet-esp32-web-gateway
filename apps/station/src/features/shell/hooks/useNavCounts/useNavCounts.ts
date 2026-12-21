/* SPDX-License-Identifier: GPL-3.0-or-later */

import useGateway from '../../../../hooks/useGateway'
import { sensorsOnCount, throttleCount } from '../../../../store'
import trainStateLook from '../../../../utils/trainStateLook'
import type { PageId } from '../../components/App/pages'

/**
 * A short live note for some pages in the navigation: locos driven, sensors on and the train's
 * state.
 */
export default function useNavCounts(): Partial<Record<PageId, string>> {
  const throttles = useGateway(throttleCount)
  const sensorsOn = useGateway(sensorsOnCount)
  const train = useGateway((state) => state.train?.state)
  const power = useGateway((state) => state.power.state)
  return {
    throttles: throttles > 0 ? String(throttles) : undefined,
    layout: sensorsOn > 0 ? `${sensorsOn} on` : undefined,
    train: train ? trainStateLook(train, power).label : undefined,
  }
}
