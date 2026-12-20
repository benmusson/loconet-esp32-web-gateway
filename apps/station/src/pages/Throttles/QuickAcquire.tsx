import { useAsyncAction, useResource, useStore } from '@esp32-web/ui'
import { ErrorText } from '@loconet-gateway/common'

import useGateway from '../../hooks/useGateway'
import { acquire, recentLocosStore, trainSettingsResource } from '../../store'
import quickLocos from '../../utils/quickLocos'

/**
 * Buttons to drive a loco in one tap: recent ones, the Christmas train and locos on the layout.
 */
export default function QuickAcquire() {
  const recent = useStore(recentLocosStore, (state) => state)
  const slots = useGateway((state) => state.slots)
  const throttles = useGateway((state) => state.throttles)
  const train = useResource(trainSettingsResource).data?.config.address ?? null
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
