/* SPDX-License-Identifier: GPL-3.0-or-later */
import { mutationOptions } from '@tanstack/react-query'

import { driveTrain } from '../../../../store'

/** The mutation key shared by every train function change. */
export const FUNCTION_KEY = ['train', 'function'] as const

/**
 * Mutation options that turn one of the train's functions on or off. Changes to one function
 * share a queue, so a release never overtakes its press.
 * @param number The function number.
 */
export default function functionMutation(number: number) {
  return mutationOptions({
    mutationKey: [...FUNCTION_KEY, number],
    scope: { id: `train-function-${number}` },
    mutationFn: (on: boolean) =>
      driveTrain({ functions: { [String(number)]: on } }),
  })
}
