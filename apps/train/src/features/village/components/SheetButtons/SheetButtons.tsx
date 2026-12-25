/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button, type IconName } from '@loconet-web-gateway/ui'

import './sheetButtons.css'

/** One button in a map sheet's row: what it does, its name and its icon. */
export interface SheetButton<T extends string> {
  value: T
  label: string
  icon: IconName
}

export interface SheetButtonsProps<T extends string> {
  buttons: readonly SheetButton<T>[]
  onPress: (value: T) => void
}

/** A row of big buttons side by side in a sheet below the map, sized to fit while the sheet is low. */
export default function SheetButtons<T extends string>({
  buttons,
  onPress,
}: SheetButtonsProps<T>) {
  return (
    <div className="sheet-buttons">
      {buttons.map(({ value, label, icon }) => (
        <Button
          key={value}
          variant="secondary"
          size="lg"
          icon={icon}
          onClick={() => onPress(value)}
        >
          {label}
        </Button>
      ))}
    </div>
  )
}
