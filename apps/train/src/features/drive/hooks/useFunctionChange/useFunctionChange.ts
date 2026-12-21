/* SPDX-License-Identifier: GPL-3.0-or-later */
import { errorMessage } from '@loconet-web-gateway/ui'
import { useState } from 'react'

import { setTrainFunction } from '../../../../store'

/**
 * Change train functions from a set of buttons, keeping the last error to show beside them.
 * @returns `change` sets a function on or off and calls `failed` if the gateway refuses; `error`
 * is the last failure, cleared on the next change.
 */
export default function useFunctionChange() {
  const [error, setError] = useState<string | null>(null)
  const change = (number: number, on: boolean, failed?: () => void) => {
    setError(null)
    setTrainFunction(number, on).catch((thrown) => {
      setError(errorMessage(thrown))
      failed?.()
    })
  }
  return { change, error }
}
