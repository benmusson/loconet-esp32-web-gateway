import { Card, Section, Table } from '@esp32-web/ui'
import type { TrainZone } from '@loconet-gateway/api'

import EmptyPanel from '../../components/EmptyPanel'
import useGateway from '../../hooks/useGateway'
import formatClock from '../../utils/formatClock'
import formatSpan from '../../utils/formatSpan'
import formatTimeOfDay from '../../utils/formatTimeOfDay'
import tripVerdict from '../../utils/tripVerdict'
import type { ZoneStat } from '../../utils/zoneStats'
import type { ZoneVisit } from '../../utils/zoneVisits'

const VISITS_SHOWN = 40

export interface ZoneTimelineProps {
  visits: ZoneVisit[]
  stats: ZoneStat[]
  zones: TrainZone[]
}

function Difference({ gap, average }: { gap: number; average: number | null }) {
  if (average === null) return null
  const verdict = tripVerdict(gap, average)
  if (verdict.kind === 'steady') {
    return <span className="timing-steady">on average</span>
  }
  const amount = formatSpan(Math.abs(verdict.difference))
  return verdict.kind === 'slow' ? (
    <span className="timing-slow">slow, +{amount}</span>
  ) : (
    <span className="timing-fast">fast, −{amount}</span>
  )
}

/**
 * Every zone the train entered, newest first, with the time from the zone before and whether that
 * was slow or fast against the zone's average.
 */
export default function ZoneTimeline({
  visits,
  stats,
  zones,
}: ZoneTimelineProps) {
  const clockOffset = useGateway((state) => state.clockOffset) ?? 0
  const shown = visits.slice(-VISITS_SHOWN).reverse()
  const oldest = shown.at(-1)
  const since = oldest ? formatTimeOfDay(oldest.at + clockOffset) : null

  return (
    <Section
      title="Recent trips"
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
                <th data-align="end">Took</th>
                <th data-align="end" className="timeline-versus">
                  Versus average
                </th>
              </>
            }
          >
            {shown.map((visit) => (
              <tr key={visit.at} data-lap={visit.zone === 1 || undefined}>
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
                <td data-align="end" className="mono timeline-versus">
                  {visit.gap !== null && (
                    <Difference
                      gap={visit.gap}
                      average={stats[visit.zone - 1]?.averageGap ?? null}
                    />
                  )}
                </td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
    </Section>
  )
}
