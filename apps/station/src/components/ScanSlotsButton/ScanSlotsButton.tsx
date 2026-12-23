/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button } from '@loconet-web-gateway/ui'

import type useScanSlots from '../../hooks/useScanSlots'

export interface ScanSlotsButtonProps {
  scan: ReturnType<typeof useScanSlots>
  disabled?: boolean
}

/**
 * The button that reads every slot from the command station again, saying so while it does.
 */
export default function ScanSlotsButton({
  scan,
  disabled = false,
}: ScanSlotsButtonProps) {
  return (
    <Button
      size="sm"
      icon="refresh"
      disabled={disabled || scan.isPending}
      onClick={() => scan.mutate()}
    >
      {scan.isPending ? 'Scanning' : 'Scan slots'}
    </Button>
  )
}
