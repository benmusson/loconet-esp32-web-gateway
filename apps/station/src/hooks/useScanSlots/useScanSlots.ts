/* SPDX-License-Identifier: GPL-3.0-or-later */
import { gateway } from '@loconet-web-gateway/common'
import { useMutation } from '@tanstack/react-query'

/**
 * Ask the command station for every slot again. The slots arrive as events.
 */
export default function useScanSlots() {
  return useMutation({ mutationFn: () => gateway.scanSlots() })
}
