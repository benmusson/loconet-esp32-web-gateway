import { EmptyState, Section } from '@esp32-web/ui'
import { sortedBy } from '@loconet-gateway/common'
import { useMemo } from 'react'

import useGateway from '../../hooks/useGateway'
import AcquireForm from './AcquireForm'
import LayoutLocos from './LayoutLocos'
import ThrottleCard from './ThrottleCard'
import './throttles.css'

/**
 * The locos this gateway drives, a form to acquire one, and the other locos on the layout.
 */
export default function ThrottlesPage() {
  const throttles = useGateway((state) => state.throttles)
  const list = useMemo(
    () => sortedBy(throttles, (throttle) => throttle.address),
    [throttles]
  )

  return (
    <div className="page">
      <Section title="Throttles" description="Locos this gateway drives.">
        <AcquireForm />
        {list.length === 0 ? (
          <EmptyState>
            No locos yet. Enter an address, or pick a loco below.
          </EmptyState>
        ) : (
          <div className="throttle-grid">
            {list.map((throttle) => (
              <ThrottleCard key={throttle.address} throttle={throttle} />
            ))}
          </div>
        )}
      </Section>
      <LayoutLocos />
    </div>
  )
}
