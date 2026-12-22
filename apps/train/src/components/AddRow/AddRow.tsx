/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ActionRow, Icon } from '@loconet-web-gateway/ui'
import './addRow.css'

export interface AddRowProps {
  label: string
  onAdd: () => void
}

/**
 * The last row of a list that adds another item to it, such as "Add a place".
 */
export default function AddRow({ label, onAdd }: AddRowProps) {
  return (
    <ActionRow
      className="add-row"
      label={label}
      leading={
        <span className="add-row-icon">
          <Icon name="plus" size={18} />
        </span>
      }
      onClick={onAdd}
    />
  )
}
