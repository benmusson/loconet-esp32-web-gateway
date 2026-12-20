import { useResource } from '@esp32-web/ui'
import { useMemo } from 'react'

import { trainSettingsResource } from '../../store'
import trainButtons from '../../utils/trainButtons'

/**
 * The names of the Christmas Train's functions, such as Lights and Bell, when the loco is the
 * train's; otherwise none.
 * @param address The loco address.
 */
export default function useTrainFunctionNames(
  address: number
): ReadonlyMap<number, string> | undefined {
  const config = useResource(trainSettingsResource).data?.config ?? null
  return useMemo(() => {
    if (!config || config.address !== address) return undefined
    return new Map(
      trainButtons(config).map((button) => [button.number, button.label])
    )
  }, [config, address])
}
