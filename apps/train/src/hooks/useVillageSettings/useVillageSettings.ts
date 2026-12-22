/* SPDX-License-Identifier: GPL-3.0-or-later */
import { villageQuery } from '@loconet-web-gateway/common'
import { useQuery } from '@tanstack/react-query'

/**
 * The village layout as the gateway keeps it, fetched when first needed and again after the gateway reconnects.
 */
export default function useVillageSettings() {
  return useQuery(villageQuery)
}
