/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  Badge,
  Button,
  Card,
  Input,
  SectionHeader,
  Table,
  ToggleGroup,
  useNow,
  useScrolledPast,
  useScrolling,
} from '@loconet-web-gateway/ui'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'

import EmptyPanel from '../../components/EmptyPanel'
import StationIcon from '../../components/StationIcon'
import busRate from '../../features/monitor/utils/busRate'
import collapseRepeats from '../../features/monitor/utils/collapseRepeats'
import filterLog, {
  type LogScope,
} from '../../features/monitor/utils/filterLog'
import useGateway from '../../hooks/useGateway'
import { dispatch, LOG_LIMIT, type LogEntry } from '../../store'
import type { MessageFamily } from '../../utils/messageFamily'
import FamilyFilter from './FamilyFilter'
import LogRow from './LogRow'
import './monitor.css'

const ROWS_SHOWN = 200
const PINNED_HEIGHT = 160

/**
 * Live bus traffic, newest first, with the result of every message the gateway sent. While the
 * page is scrolling, and while the reader is scrolled down into older packets, the list holds
 * still, so new ones arriving at the top do not move what is under their finger or push what they
 * are reading off the screen; it catches up when they stop at the top.
 */
export default function MonitorPage() {
  const log = useGateway((state) => state.log)
  const now = useNow(1_000)
  const [paused, setPaused] = useState<LogEntry[] | null>(null)
  const [scope, setScope] = useState<LogScope>('all')
  const [params, setParams] = useSearchParams()
  const query = params.get('filter') ?? ''
  const [families, setFamilies] = useState<Set<MessageFamily>>(new Set())
  const [listTop, readingOlder] = useScrolledPast<HTMLDivElement>(PINNED_HEIGHT)
  const scrolling = useScrolling()
  const hold = readingOlder || scrolling
  const [held, setHeld] = useState<LogEntry[] | null>(null)
  if (hold && !held) setHeld(log)
  if (!hold && held) setHeld(null)
  const frozen = paused ?? held
  const source = frozen ?? log
  const rows = useMemo(
    () =>
      collapseRepeats(filterLog(source, scope, query, ROWS_SHOWN, families)),
    [source, scope, query, families]
  )
  const frozenAt = frozen?.at(-1)?.id ?? 0
  const waiting = frozen ? log.filter((entry) => entry.id > frozenAt).length : 0
  const rate = busRate(log, now)

  const clear = () => {
    dispatch({ type: 'clearLog' })
    if (paused) setPaused([])
  }

  return (
    <div className="page monitor-page">
      <SectionHeader
        title="Monitor"
        description={`Newest first. ${log.length} of up to ${LOG_LIMIT} packets kept in this browser.`}
        actions={
          <div className="monitor-live">
            <Badge
              tone={paused ? 'warning' : rate > 0 ? 'success' : 'outline'}
              dot
            >
              {paused
                ? `Paused, ${waiting} new`
                : held
                  ? `${waiting} new above`
                  : `${rate.toFixed(1)} packets/s`}
            </Badge>
            <Button
              size="sm"
              variant={paused ? 'primary' : 'outline'}
              icon={paused ? 'play' : 'pause'}
              onClick={() => setPaused(paused ? null : log)}
            >
              {paused ? 'Resume' : 'Pause'}
            </Button>
            <Button size="sm" icon="trash" onClick={clear}>
              Clear
            </Button>
          </div>
        }
      />
      <div className="monitor-toolbar">
        <div className="search-field">
          <StationIcon name="search" size={14} />
          <Input
            type="search"
            placeholder="Filter by name, field or bytes"
            aria-label="Filter packets"
            value={query}
            onChange={(event) =>
              setParams(
                event.target.value ? { filter: event.target.value } : {},
                { replace: true, preventScrollReset: true }
              )
            }
          />
        </div>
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
        <FamilyFilter selected={families} onChange={setFamilies} />
      </div>
      <div ref={listTop} className="monitor-list-top" />
      {rows.length === 0 ? (
        source.length === 0 ? (
          <EmptyPanel icon="activity" title="Waiting for traffic on the bus">
            Every packet seen on LocoNet shows here as it arrives.
          </EmptyPanel>
        ) : (
          <EmptyPanel icon="search" title="No packets match">
            Change the filter to see more.
          </EmptyPanel>
        )
      ) : (
        <Card className="monitor-card">
          <Table
            compact
            className="monitor-table"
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
            {rows.map((group) => (
              <LogRow
                key={group.entry.id}
                entry={group.entry}
                count={group.count}
              />
            ))}
          </Table>
        </Card>
      )}
    </div>
  )
}
