/* SPDX-License-Identifier: GPL-3.0-or-later */

import { ErrorText } from '@loconet-web-gateway/common'
import { useStateQuery } from '@loconet-web-gateway/ui'

import useGateway from '../../../../hooks/useGateway'
import useTrainConfig from '../../../../hooks/useTrainConfig'
import { recentLocosQuery } from '../../../../store'
import useAcquire from '../../hooks/useAcquire'
import quickLocos from '../../utils/quickLocos'

/**
 * Buttons to drive a loco in one tap: recent ones, the Christmas Train and locos on the layout.
 */
export default function QuickAcquire() {
  const recent = useStateQuery(recentLocosQuery, (state) => state)
  const slots = useGateway((state) => state.slots)
  const throttles = useGateway((state) => state.throttles)
  const train = useTrainConfig()?.train.address ?? null
  const take = useAcquire()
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
            disabled={take.isPending}
            onClick={() => take.mutate(loco.address)}
          >
            <span className="quick-loco-address">{loco.address}</span>
            <span className="quick-loco-note">{loco.note}</span>
          </button>
        ))}
      </div>
      <ErrorText error={take.error} />
    </div>
  )
}
