/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'
import { rules } from '@loconet-web-gateway/api/rules'
import { List, TextFieldRow } from '@loconet-web-gateway/ui'
import { useEffect, useRef } from 'react'

import { VILLAGE_STYLES } from '../../utils/villageStyles'

export interface BuildingNameFieldProps {
  building: VillageBuilding
  error?: string
  focus?: boolean
  onChange: (building: VillageBuilding) => void
}

/** A building's name, its style's name showing until it has one, ready to type in when `focus` says so. */
export default function BuildingNameField({
  building,
  error,
  focus = false,
  onChange,
}: BuildingNameFieldProps) {
  const input = useRef<HTMLInputElement | null>(null)
  useEffect(() => {
    if (focus) input.current?.focus({ preventScroll: true })
  }, [focus])
  return (
    <List>
      <TextFieldRow
        label="Name"
        error={error}
        value={building.name}
        maxLength={rules.VillageBuilding.properties.name.maxLength}
        placeholder={VILLAGE_STYLES[building.style].label}
        inputRef={input}
        onChange={(name) => onChange({ ...building, name })}
      />
    </List>
  )
}
