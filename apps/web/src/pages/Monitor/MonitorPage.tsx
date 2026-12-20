import {
  Button,
  Card,
  EmptyState,
  Input,
  Section,
  Table,
  ToggleGroup,
} from '@esp32-web/ui'
import { useMemo, useState } from 'react'

import useGateway from '../../hooks/useGateway'
import { gatewayStore, LOG_LIMIT, type LogEntry } from '../../store'
import filterLog, { type LogScope } from '../../utils/filterLog'
import LogRow from './LogRow'
import './monitor.css'

const ROWS_SHOWN = 200

/**
 * Live bus traffic, newest first, with the result of every message the gateway sent.
 */
export default function MonitorPage() {
  const log = useGateway((state) => state.log)
  const [paused, setPaused] = useState<LogEntry[] | null>(null)
  const [scope, setScope] = useState<LogScope>('all')
  const [query, setQuery] = useState('')
  const source = paused ?? log
  const rows = useMemo(
    () => filterLog(source, scope, query, ROWS_SHOWN),
    [source, scope, query]
  )

  const clear = () => {
    gatewayStore.dispatch({ type: 'clearLog' })
    if (paused) setPaused([])
  }

  return (
    <div className="page">
      <Section
        title="Monitor"
        description={`Newest first. ${log.length} of up to ${LOG_LIMIT} packets kept in this browser.`}
        actions={
          <>
            <Button
              size="sm"
              icon={paused ? 'play' : 'pause'}
              onClick={() => setPaused(paused ? null : log)}
            >
              {paused ? 'Resume' : 'Pause'}
            </Button>
            <Button size="sm" icon="trash" onClick={clear}>
              Clear
            </Button>
          </>
        }
      >
        <div className="monitor-filters">
          <Input
            type="search"
            className="monitor-search"
            placeholder="Filter by name, field or bytes"
            aria-label="Filter packets"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <ToggleGroup
            size="sm"
            aria-label="Show"
            value={scope}
            onValueChange={setScope}
            items={[
              { value: 'all', label: 'All' },
              { value: 'gateway', label: 'Sent by gateway' },
              { value: 'failed', label: 'Failed' },
            ]}
          />
        </div>
        {rows.length === 0 ? (
          <EmptyState>
            {source.length === 0
              ? 'Waiting for traffic on the bus.'
              : 'No packets match.'}
          </EmptyState>
        ) : (
          <Card className="monitor-card">
            <Table
              compact
              maxHeight="70vh"
              aria-label="Packets"
              head={
                <>
                  <th>Time</th>
                  <th>Message</th>
                  <th>Fields</th>
                  <th>Bytes</th>
                </>
              }
            >
              {rows.map((entry) => (
                <LogRow key={entry.id} entry={entry} />
              ))}
            </Table>
          </Card>
        )}
      </Section>
    </div>
  )
}
