/* SPDX-License-Identifier: GPL-3.0-or-later */
import { createGatewayClient } from '@loconet-web-gateway/common'

/** The Christmas Train's query cache: the live gateway state and everything fetched. */
export const queryClient = createGatewayClient()
