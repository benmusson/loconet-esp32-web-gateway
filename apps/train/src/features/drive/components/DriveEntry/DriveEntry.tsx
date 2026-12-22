/* SPDX-License-Identifier: GPL-3.0-or-later */
import EntryCard from '../../../../components/EntryCard'

export interface DriveEntryProps {
  compact?: boolean
}

/**
 * The way into driving the train yourself, from home: a lever-and-train card saying what is
 * inside, or just its name when `compact`.
 */
export default function DriveEntry({ compact = false }: DriveEntryProps) {
  return (
    <EntryCard
      to="/drive"
      icon="train"
      title="Drive the train"
      detail={compact ? undefined : 'The throttle, the lights and the map'}
    />
  )
}
