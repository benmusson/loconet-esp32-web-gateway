/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Activity, type ComponentType, useState } from 'react'

export interface ViewStackProps<Id extends string> {
  views: Record<Id, ComponentType>
  current: Id
}

/**
 * Shows the current view and keeps every view shown before mounted but hidden, so switching back
 * is instant and keeps the view's state, input and data. Hidden views pause their effects.
 */
export default function ViewStack<Id extends string>({
  views,
  current,
}: ViewStackProps<Id>) {
  const [visited, setVisited] = useState<Id[]>([current])
  if (!visited.includes(current)) setVisited([...visited, current])

  return visited.map((id) => {
    const View: ComponentType = views[id]
    return (
      <Activity key={id} mode={id === current ? 'visible' : 'hidden'}>
        <View />
      </Activity>
    )
  })
}
