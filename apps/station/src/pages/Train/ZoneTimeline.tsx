import { Card, Section, Table } from '@esp32-web/ui'
import type { TrainZone } from '@loconet-gateway/api'

import EmptyPanel from '../../components/EmptyPanel'
import useGateway from '../../hooks/useGateway'
import formatClock from '../../utils/formatClock'
import formatSpan from '../../utils/formatSpan'
import type { ZoneStat } from '../../utils/zoneStats'
import type { ZoneVisit } from '../../utils/zoneVisits'

const VISITS_SHOWN = 40
const STEADY_MS = 500

export interface ZoneTimelineProps {
  visits: ZoneVisit[]
  stats: ZoneStat[]
  zones: TrainZone[]
}

function Difference({ gap, average }: { gap: number; average: number | null }) {
  if (average === null) return null
  const difference = gap - average
  if (Math.abs(difference) < STEADY_MS) {
    return <span className="timing-steady">on average</span>
  }
  return (
    <span className={difference > 0 ? 'timing-slow' : 'timing-fast'}>
      {difference > 0 ? '+' : '−'}
      {formatSpan(Math.abs(difference))}
    </span>
  )
}

/**
 * Every zone the train entered, newest first, with the time from the zone before and how that
 * compares with the zone's average.
 */
export default function ZoneTimeline({
  visits,
  stats,
  zones,
}: ZoneTimelineProps) {
  const clockOffset = useGateway((state) => state.clockOffset) ?? 0
  const shown = visits.slice(-VISITS_SHOWN).reverse()

  return (
    <Section
      title="Timeline"
      description="Zones entered since this page opened, newest first."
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
                <th data-align="end">Versus average</th>
              </>
            }
          >
            {shown.map((visit) => (
              <tr key={visit.at} data-lap={visit.zone === 1 || undefined}>
                <td className="mono muted">
                  {formatClock(visit.at + clockOffset)}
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
                <td data-align="end" className="mono">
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
