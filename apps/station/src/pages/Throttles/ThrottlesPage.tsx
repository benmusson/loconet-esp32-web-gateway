/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Section } from '@loconet-web-gateway/ui'
import { useMemo } from 'react'

import EmptyPanel from '../../components/EmptyPanel'
import AcquireForm from '../../features/throttles/components/AcquireForm'
import QuickAcquire from '../../features/throttles/components/QuickAcquire'
import useGateway from '../../hooks/useGateway'
import sortedBy from '../../utils/sortedBy'
import LayoutLocos from './LayoutLocos'
import ThrottleActivity from './ThrottleActivity'
import ThrottleCard from './ThrottleCard'
import './throttles.css'

/**
 * The locos this gateway drives beside ways to acquire more: by address, a quick pick and the
 * other locos on the layout.
 */
export default function ThrottlesPage() {
  const throttles = useGateway((state) => state.throttles)
  const list = useMemo(
    () => sortedBy(throttles, (throttle) => throttle.address),
    [throttles]
  )

  return (
    <div className="page throttles-page">
      <Section
        title="Throttles"
        description="Locos this gateway drives."
        actions={<AcquireForm />}
      >
        {list.length === 0 ? (
          <EmptyPanel
            icon="gauge"
            title="No locos yet"
            actions={<QuickAcquire />}
          >
            Enter an address to drive a loco from here, or press Ctrl K and type
            it.
          </EmptyPanel>
        ) : (
          <div className="throttle-grid" data-count={Math.min(list.length, 3)}>
            {list.map((throttle) => (
              <ThrottleCard key={throttle.address} throttle={throttle} />
            ))}
          </div>
        )}
      </Section>
      <aside className="throttles-side">
        {list.length > 0 && (
          <section className="side-card">
            <h2 className="side-card-title">Drive another</h2>
            <QuickAcquire />
          </section>
        )}
        <ThrottleActivity />
        <LayoutLocos />
      </aside>
    </div>
  )
}
