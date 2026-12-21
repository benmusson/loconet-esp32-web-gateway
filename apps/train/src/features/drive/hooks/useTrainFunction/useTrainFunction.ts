/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useMutation, useMutationState } from '@tanstack/react-query'

import functionMutation, { FUNCTION_KEY } from '../../utils/functionMutation'
import shownFunction from '../../utils/shownFunction'

/**
 * One of the train's functions. A change shows at once and goes back to the gateway's state if
 * it fails.
 * @param number The function number.
 * @param reported Whether the gateway reports it on.
 * @returns Whether to show it on, and a function that changes it.
 */
export default function useTrainFunction(number: number, reported: boolean) {
  const { mutate } = useMutation(functionMutation(number))
  const pending = useMutationState({
    filters: { mutationKey: [...FUNCTION_KEY, number], status: 'pending' },
    select: (mutation) => mutation.state.variables as boolean,
  })
  return { on: shownFunction(pending, reported), change: mutate }
}
