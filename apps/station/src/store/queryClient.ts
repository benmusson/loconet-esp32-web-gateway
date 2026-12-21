/* SPDX-License-Identifier: GPL-3.0-or-later */
import { createGatewayClient } from '@loconet-web-gateway/common'

/** The Command Station's query cache: the live gateway state, what is fetched, toasts and recent locos. */
export const queryClient = createGatewayClient()
