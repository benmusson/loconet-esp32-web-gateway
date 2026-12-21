/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useMutation } from '@tanstack/react-query'

import { acquire } from '../../../../store'

/**
 * Take a loco to drive, without stealing it from a throttle that has it.
 */
export default function useAcquire() {
  return useMutation({
    mutationKey: ['throttle', 'acquire'],
    mutationFn: (address: number) => acquire(address, false),
  })
}
