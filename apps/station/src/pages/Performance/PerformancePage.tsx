/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'
import { Section } from '@loconet-web-gateway/ui'

import EmptyPanel from '../../components/EmptyPanel'
import usePerformance from '../../features/performance/hooks/usePerformance'
import cpuLoad from '../../features/performance/utils/cpuLoad'
import workRates from '../../features/performance/utils/workRates'
import CpuCard from './CpuCard'
import FlashCard from './FlashCard'
import HeapCard from './HeapCard'
import HoldersCard from './HoldersCard'
import StacksCard from './StacksCard'
import StaticCard from './StaticCard'
import TimingsCard from './TimingsCard'
import './performance.css'

/**
 * Where the gateway's memory and time go, read every two seconds while the page is open.
 */
export default function PerformancePage() {
  const { current, previous, history, error } = usePerformance()
  return (
    <div className="page">
      <Section
        title="Performance"
        description="Memory and time, read every two seconds while this page is open."
      >
        {error && <ErrorText error={error} />}
        {current ? (
          <div className="performance-grid">
            <HeapCard heap={current.heap} />
            <HoldersCard performance={current} />
            <CpuCard
              load={previous ? cpuLoad(previous, current) : null}
              history={history}
            />
            <TimingsCard
              rates={
                previous
                  ? workRates(previous, current)
                  : workRates(current, current)
              }
            />
            <StacksCard tasks={current.tasks} />
            <FlashCard app={current.app} nvs={current.nvs} />
            <StaticCard />
          </div>
        ) : (
          <EmptyPanel icon="chartBar" title="Reading the gateway…" />
        )}
      </Section>
    </div>
  )
}
