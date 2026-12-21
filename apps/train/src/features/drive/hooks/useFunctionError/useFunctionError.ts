/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useMutationState } from '@tanstack/react-query'

import { FUNCTION_KEY } from '../../utils/functionMutation'

/**
 * Why the latest change to any of the train's functions failed, or null once a later change
 * goes through.
 */
export default function useFunctionError(): Error | null {
  const errors = useMutationState({
    filters: { mutationKey: FUNCTION_KEY },
    select: (mutation) => mutation.state.error,
  })
  return errors.at(-1) ?? null
}
