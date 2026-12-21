/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useCallback, useState } from 'react'

import errorMessage from '../../utils/errorMessage'

export interface AsyncAction {
  busy: boolean
  error: string | null
  run: <T>(action: () => Promise<T>) => Promise<T | undefined>
  setError: (error: string | null) => void
}

/**
 * Run async actions and track whether one is running and the last error.
 * `run` resolves to the action's result, or undefined when it failed.
 */
export default function useAsyncAction(): AsyncAction {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = useCallback(async <T>(action: () => Promise<T>) => {
    setBusy(true)
    setError(null)
    try {
      return await action()
    } catch (thrown) {
      setError(errorMessage(thrown))
      return undefined
    } finally {
      setBusy(false)
    }
  }, [])

  return { busy, error, run, setError }
}
