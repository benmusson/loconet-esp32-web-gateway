/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsLocation } from '@loconet-web-gateway/api'
import { ActionRow, FieldRow, List, StatusRow } from '@loconet-web-gateway/ui'
import { useState } from 'react'

import PendingActions from '../../../../components/PendingActions'
import usePendingChanges from '../../../../hooks/usePendingChanges'
import useTownSearch from '../../hooks/useTownSearch'
import coordinate, { coordinateText } from '../../utils/coordinate'
import momentRanges from '../../utils/momentRanges'
import townLocation, { townName } from '../../utils/townLocation'

export interface VillageTownGroupProps {
  location: LightsLocation | null
  saving: boolean
  onChange: (location: LightsLocation) => void
}

interface Typed {
  latitude: string
  longitude: string
}

const typedOf = (location: LightsLocation | null): Typed => ({
  latitude: location ? coordinateText(location.latitude) : '',
  longitude: location ? coordinateText(location.longitude) : '',
})

const sameTyped = (a: Typed, b: Typed) =>
  a.latitude.trim() === b.latitude.trim() &&
  a.longitude.trim() === b.longitude.trim()

/**
 * Where the village is, for its sunset and weather: a town found by name with Open-Meteo's search, run from this
 * phone, or a latitude and longitude typed in and kept until Save.
 */
export default function VillageTownGroup({
  location,
  saving,
  onChange,
}: VillageTownGroupProps) {
  const [name, setName] = useState('')
  const towns = useTownSearch(name)
  const typed = usePendingChanges(typedOf(location), sameTyped)
  const latitude = coordinate(typed.value.latitude, momentRanges.latitude)
  const longitude = coordinate(typed.value.longitude, momentRanges.longitude)
  const pick = (next: LightsLocation) => {
    onChange(next)
    setName('')
    typed.discard()
  }
  return (
    <List
      header="Village location"
      footer="Dusk follows the sunset here and the weather reads its sky. The nearest town is close enough. The search runs from this phone."
    >
      <StatusRow
        label="Town"
        value={location ? location.name || 'Set by hand' : 'Not set'}
      />
      <FieldRow label="Find">
        <input
          className="ui-row-input"
          data-align="end"
          type="search"
          value={name}
          placeholder="Town name"
          autoComplete="off"
          enterKeyHint="search"
          onChange={(event) => setName(event.target.value)}
        />
      </FieldRow>
      {towns.isError && <StatusRow value="The town search isn’t answering." />}
      {towns.data?.map((town) => (
        <ActionRow
          key={town.id}
          label={townName(town)}
          onClick={() => pick(townLocation(town))}
        />
      ))}
      {towns.data?.length === 0 && <StatusRow value="No town by that name." />}
      <FieldRow
        label="Latitude"
        error={
          latitude === null && typed.value.latitude
            ? 'From -90 to 90'
            : undefined
        }
      >
        <input
          className="ui-row-input"
          data-align="end"
          value={typed.value.latitude}
          placeholder="43.16"
          inputMode="decimal"
          onChange={(event) =>
            typed.change({ ...typed.value, latitude: event.target.value })
          }
        />
      </FieldRow>
      <FieldRow
        label="Longitude"
        error={
          longitude === null && typed.value.longitude
            ? 'From -180 to 180'
            : undefined
        }
      >
        <input
          className="ui-row-input"
          data-align="end"
          value={typed.value.longitude}
          placeholder="-77.61"
          inputMode="decimal"
          onChange={(event) =>
            typed.change({ ...typed.value, longitude: event.target.value })
          }
        />
      </FieldRow>
      {typed.pending && (
        <StatusRow>
          <PendingActions
            pending
            saving={saving}
            disabled={latitude === null || longitude === null}
            onSave={() =>
              latitude !== null &&
              longitude !== null &&
              pick({ name: '', latitude, longitude })
            }
            onDiscard={typed.discard}
          />
        </StatusRow>
      )}
    </List>
  )
}
