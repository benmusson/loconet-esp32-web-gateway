/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainZone } from '@loconet-web-gateway/api'
import { Card, Section, Table } from '@loconet-web-gateway/ui'

import EmptyPanel from '../../components/EmptyPanel'
import formatSpan from '../../features/train/utils/formatSpan'
import formatTimeOfDay from '../../features/train/utils/formatTimeOfDay'
import type { ZoneVisit } from '../../features/train/utils/zoneVisits'
import useGateway from '../../hooks/useGateway'
import formatClock from '../../utils/formatClock'

const VISITS_SHOWN = 40

export interface ZoneTimelineProps {
  visits: ZoneVisit[]
  zones: TrainZone[]
}

/**
 * Every zone the train entered, newest first, with the time since it entered the zone before.
 * Stations are marked.
 */
export default function ZoneTimeline({ visits, zones }: ZoneTimelineProps) {
  const clockOffset = useGateway((state) => state.clockOffset) ?? 0
  const shown = visits.slice(-VISITS_SHOWN).reverse()
  const oldest = shown.at(-1)
  const since = oldest ? formatTimeOfDay(oldest.at + clockOffset) : null

  return (
    <Section
      title="Zone entries"
      description={
        since
          ? `Zones entered since ${since}, newest first.`
          : 'Zones entered, newest first.'
      }
    >
      {shown.length === 0 ? (
        <EmptyPanel icon="clock" title="No zone entries yet">
          They appear as the train passes the zone sensors.
        </EmptyPanel>
      ) : (
        <Card className="table-card">
          <Table
            compact
            maxHeight="520px"
            aria-label="Zone entries"
            head={
              <>
                <th>Time</th>
                <th>Zone</th>
                <th data-align="end">Since the zone before</th>
              </>
            }
          >
            {shown.map((visit) => (
              <tr
                key={visit.at}
                data-station={zones[visit.zone - 1]?.station || undefined}
              >
                <td className="mono muted">
                  {formatClock(visit.at + clockOffset).slice(0, 8)}
                  <span className="timeline-ms">
                    {formatClock(visit.at + clockOffset).slice(8)}
                  </span>
                </td>
                <td>
                  <span className="timeline-zone">
                    <span className="timeline-number">{visit.zone}</span>
                    {zones[visit.zone - 1]?.name ?? `Zone ${visit.zone}`}
                  </span>
                </td>
                <td data-align="end" className="mono">
                  {visit.gap === null ? '–' : formatSpan(visit.gap)}
                </td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
    </Section>
  )
}
