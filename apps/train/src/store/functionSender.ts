/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Coalescer, coalesce } from '@loconet-web-gateway/ui'

import { driveTrain } from './trainActions'

const senders = new Map<number, Coalescer<boolean>>()

/**
 * Turn one of the train's functions on or off. Changes to each function go to the gateway one at
 * a time, wherever they come from, so a release never overtakes its press.
 * @param number The function number.
 * @param on Whether it should be on.
 */
export function setTrainFunction(number: number, on: boolean): Promise<void> {
  let sender = senders.get(number)
  if (!sender) {
    sender = coalesce((value: boolean) =>
      driveTrain({ functions: { [String(number)]: value } })
    )
    senders.set(number, sender)
  }
  return sender.push(on)
}
