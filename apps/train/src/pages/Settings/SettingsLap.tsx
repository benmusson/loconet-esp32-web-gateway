/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { ErrorText } from '@loconet-web-gateway/common'
import { Button, hashFor, List, NavBar, Row } from '@loconet-web-gateway/ui'

import CheckMark from '../../components/CheckMark'
import Screen from '../../components/Screen'
import StopButton from '../../components/StopButton'
import type { TestLap } from '../../features/season/hooks/useTestLap'
import numberedZones from '../../utils/numberedZones'

export interface TestLapPageProps {
  config: TrainConfig
  lap: TestLap
}

function lapFooter(lap: TestLap): string | undefined {
  if (lap.done) return 'The train has stopped. All set for the show.'
  if (lap.silent.length > 0) {
    return "Check that the train went all the way round, that the detector is wired up, and that the place's track spot in Settings matches."
  }
  return undefined
}

function startLabel(lap: TestLap): string {
  if (lap.running) return 'Testing'
  return lap.started ? 'Run it again' : 'Start test lap'
}

/**
 * The test lap: each place ticks as the layout sees the train pass it, with Start and Stop.
 */
export default function TestLapPage({ config, lap }: TestLapPageProps) {
  return (
    <Screen
      nav={
        <NavBar
          title="Test lap"
          back={{ label: 'The season', href: hashFor('season') }}
        />
      }
    >
      <p className="screen-intro">
        The train drives forward once round the loop at regular speed. Each
        place ticks as the layout sees the train there.
      </p>
      <List header={lap.status} footer={lapFooter(lap)}>
        {numberedZones(config.zones).map(({ zone, number }) => (
          <Row
            key={number}
            leading={
              <CheckMark done={lap.progress[number - 1]} number={number} />
            }
            label={zone.name}
            value={lap.progress[number - 1] ? 'Seen' : undefined}
          />
        ))}
      </List>
      <div className="season-actions">
        <Button
          variant="primary"
          size="lg"
          icon="play"
          disabled={lap.busy || lap.running}
          onClick={lap.start}
        >
          {startLabel(lap)}
        </Button>
        <StopButton disabled={lap.busy || !lap.running} onStop={lap.stop} />
      </div>
      <ErrorText error={lap.error} />
    </Screen>
  )
}
