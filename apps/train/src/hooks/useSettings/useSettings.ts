/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainSettingsQuery } from '@loconet-web-gateway/common'
import { useQuery } from '@tanstack/react-query'

/**
 * The train settings, fetched when the app starts and again after the gateway reconnects.
 */
export default function useSettings() {
  return useQuery(trainSettingsQuery)
}
