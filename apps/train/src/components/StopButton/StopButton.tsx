/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button, Icon } from '@loconet-web-gateway/ui'
import './stopButton.css'

export interface StopButtonProps {
  disabled?: boolean
  onStop: () => void
}

/**
 * Stop, as on the home screen: a red square on a dark key.
 */
export default function StopButton({ disabled, onStop }: StopButtonProps) {
  return (
    <Button
      className="stop-button"
      variant="secondary"
      size="lg"
      disabled={disabled}
      onClick={onStop}
    >
      <Icon name="square" size={18} />
      Stop
    </Button>
  )
}
