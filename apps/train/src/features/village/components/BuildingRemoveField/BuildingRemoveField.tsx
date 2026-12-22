/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ActionRow, List } from '@loconet-web-gateway/ui'

/** The row that takes a building out of the village. */
export default function BuildingRemoveField({
  onRemove,
}: {
  onRemove: () => void
}) {
  return (
    <List>
      <ActionRow
        label="Remove this building"
        tone="danger"
        onClick={onRemove}
      />
    </List>
  )
}
