/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button } from '@loconet-web-gateway/ui'

export interface TrackToolsProps {
  drawing: boolean
  onDraw: () => void
  onBuild: () => void
  onCancel: () => void
  onLearn: () => void
}

/** What the track tab offers along the bottom: Draw, Build and Learn, or Cancel while a loop is being drawn. */
export default function TrackTools({
  drawing,
  onDraw,
  onBuild,
  onCancel,
  onLearn,
}: TrackToolsProps) {
  if (drawing) {
    return (
      <Button variant="secondary" size="lg" icon="x" onClick={onCancel}>
        Cancel
      </Button>
    )
  }
  return (
    <>
      <Button variant="secondary" size="lg" icon="pencil" onClick={onDraw}>
        Draw
      </Button>
      <Button variant="secondary" size="lg" icon="plus" onClick={onBuild}>
        Build
      </Button>
      <Button variant="primary" size="lg" icon="route" onClick={onLearn}>
        Learn
      </Button>
    </>
  )
}
