/* SPDX-License-Identifier: GPL-3.0-or-later */

import { ErrorText } from '@loconet-web-gateway/common'
import { useAsyncAction, useStore } from '@loconet-web-gateway/ui'
import useGateway from '../../../../hooks/useGateway'
import useTrainConfig from '../../../../hooks/useTrainConfig'
import { acquire, recentLocosStore } from '../../../../store'
import quickLocos from '../../utils/quickLocos'

/**
 * Buttons to drive a loco in one tap: recent ones, the Christmas Train and locos on the layout.
 */
export default function QuickAcquire() {
  const recent = useStore(recentLocosStore, (state) => state)
  const slots = useGateway((state) => state.slots)
  const throttles = useGateway((state) => state.throttles)
  const train = useTrainConfig()?.train.address ?? null
  const { busy, error, run } = useAsyncAction()
  const locos = quickLocos(recent, train, slots, throttles)

  if (locos.length === 0) return null
  return (
    <div className="quick-acquire">
      <span className="quick-acquire-label">Quick pick</span>
      <div className="quick-acquire-list">
        {locos.map((loco) => (
          <button
            key={loco.address}
            type="button"
            className="quick-loco"
            disabled={busy}
            onClick={() => run(() => acquire(loco.address, false))}
          >
            <span className="quick-loco-address">{loco.address}</span>
            <span className="quick-loco-note">{loco.note}</span>
          </button>
        ))}
      </div>
      <ErrorText error={error} />
    </div>
  )
}
