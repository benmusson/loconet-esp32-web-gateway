/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button } from '@loconet-web-gateway/ui'

import './zoomButtons.css'

export interface ZoomButtonsProps {
  onZoom: (factor: number) => void
  onFit: () => void
}

const STEP = 1.4

/** Buttons in the corner of a wide editor's map to zoom in and out round the middle and to fit the whole plan. */
export default function ZoomButtons({ onZoom, onFit }: ZoomButtonsProps) {
  return (
    <div className="zoom-buttons">
      <Button
        variant="secondary"
        size="sm"
        icon="zoomIn"
        aria-label="Zoom in"
        onClick={() => onZoom(STEP)}
      />
      <Button
        variant="secondary"
        size="sm"
        icon="zoomOut"
        aria-label="Zoom out"
        onClick={() => onZoom(1 / STEP)}
      />
      <Button variant="secondary" size="sm" icon="fit" onClick={onFit}>
        Fit
      </Button>
    </div>
  )
}
