/* SPDX-License-Identifier: GPL-3.0-or-later */

import { trainButtons } from '@loconet-web-gateway/common'
import { useMemo } from 'react'
import useTrainConfig from '../../../../hooks/useTrainConfig'

/**
 * The names of the Christmas Train's functions, such as Lights and Bell, when the loco is the
 * train's; otherwise none.
 * @param address The loco address.
 */
export default function useTrainFunctionNames(
  address: number
): ReadonlyMap<number, string> | undefined {
  const config = useTrainConfig()
  return useMemo(() => {
    if (!config || config.train.address !== address) return undefined
    return new Map(
      trainButtons(config).map((button) => [button.number, button.label])
    )
  }, [config, address])
}
