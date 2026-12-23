/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainStatus } from '@loconet-web-gateway/api'

import { dispatch } from './live'

/**
 * Wait for a train request and put the train the gateway returns in the store.
 * @param request A request to one of the train endpoints.
 */
export async function applyTrainResponse(
  request: Promise<TrainStatus>
): Promise<void> {
  dispatch({
    type: 'trainResponse',
    train: await request,
    receivedAt: Date.now(),
  })
}
