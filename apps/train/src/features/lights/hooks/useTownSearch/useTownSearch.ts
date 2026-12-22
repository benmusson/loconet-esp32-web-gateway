/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import type { Town } from '../../utils/townLocation'

const SEARCH_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const SEARCH_AFTER_MS = 400
const SHORTEST = 2
const RESULTS = 6

async function findTowns(name: string, signal: AbortSignal): Promise<Town[]> {
  const query = new URLSearchParams({
    name,
    count: String(RESULTS),
    language: 'en',
    format: 'json',
  })
  const response = await fetch(`${SEARCH_URL}?${query}`, { signal })
  if (!response.ok) throw new Error('The town search isn’t answering.')
  const found = (await response.json()) as { results?: Town[] }
  return found.results ?? []
}

/**
 * Towns matching a name, from Open-Meteo's geocoding search over the phone's own internet, a moment after the
 * typing stops.
 * @param name What has been typed.
 */
export default function useTownSearch(name: string) {
  const [settled, setSettled] = useState(name)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(name.trim()), SEARCH_AFTER_MS)
    return () => clearTimeout(timer)
  }, [name])
  return useQuery({
    queryKey: ['towns', settled],
    queryFn: ({ signal }) => findTowns(settled, signal),
    enabled: settled.length >= SHORTEST,
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  })
}
