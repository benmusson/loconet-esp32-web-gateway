/* SPDX-License-Identifier: GPL-3.0-or-later */
import { gateway, type PowerCommand } from '@loconet-web-gateway/common'
import { useMutation } from '@tanstack/react-query'

/**
 * Switch the track power on or off, or stop every loco at once. The new state arrives as an event.
 */
export default function usePowerCommand() {
  return useMutation({
    mutationKey: ['power'],
    mutationFn: (state: PowerCommand) => gateway.setPower({ state }),
  })
}
