/* SPDX-License-Identifier: GPL-3.0-or-later */
import { lightsSettingsQuery } from '@loconet-web-gateway/common'
import { useQuery } from '@tanstack/react-query'

/**
 * The lights board and the houses, fetched when first needed and again after the gateway reconnects.
 */
export default function useLightsSettings() {
  return useQuery(lightsSettingsQuery)
}
