/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import type { ComponentType } from 'react'

import type { LearnedSpot } from '../../features/setup/utils/learnSpots'
import type { WizardStep } from '../../features/setup/utils/nextStep'
import startAtLowest from '../../features/setup/utils/startAtLowest'
import suggestStations from '../../features/setup/utils/suggestStations'
import zonesFromSpots from '../../features/setup/utils/zonesFromSpots'
import timeZoneForIana from '../../utils/timeZoneForIana'
import SetupDone from './SetupDone'
import SetupLap from './SetupLap'
import SetupSchedule from './SetupSchedule'
import SetupStops from './SetupStops'
import SetupTrack from './SetupTrack'
import SetupWelcome from './SetupWelcome'
import type { SetupStepProps } from './setupStep'

/** What the setup knows when a step is left going forward. */
export interface SetupLeaving {
  learned: LearnedSpot[]
  lapDone: boolean
  settingsSaved: boolean | undefined
  browserZone: string
}

/** What Continue does: go to the next step, save the settings, or start the train. */
export type SetupForward = 'next' | 'save' | 'start'

/** What the way back does: skip the setup, go to the step before, or close the finished setup. */
export type SetupBack = 'skip' | 'previous' | 'close'

/** One step of the setup: its title and view, its buttons, and how it changes the settings on the way out. */
export interface SetupStepPlan {
  title: string
  View: ComponentType<SetupStepProps>
  forward: SetupForward
  forwardLabel: string
  skipLabel?: string
  back: SetupBack
  backLabel: string
  leave?: (config: TrainConfig, leaving: SetupLeaving) => TrainConfig
}

function placesFromLap(
  config: TrainConfig,
  { learned, lapDone }: SetupLeaving
): TrainConfig {
  if (!lapDone) return config
  const spots = startAtLowest(learned.map((spot) => spot.address))
  return {
    ...config,
    zones: suggestStations(zonesFromSpots(spots, config.zones)),
  }
}

function browserTimeZone(
  config: TrainConfig,
  { settingsSaved, browserZone }: SetupLeaving
): TrainConfig {
  if (settingsSaved !== false) return config
  return {
    ...config,
    schedule: { ...config.schedule, time_zone: timeZoneForIana(browserZone) },
  }
}

const onward = {
  forward: 'next',
  forwardLabel: 'Continue',
  back: 'previous',
  backLabel: 'Back',
} as const

/** Every step of the setup in order of the wizard. */
export const SETUP_STEPS: Record<WizardStep, SetupStepPlan> = {
  welcome: {
    ...onward,
    title: 'Welcome',
    View: SetupWelcome,
    forwardLabel: 'Get started',
    back: 'skip',
    backLabel: 'Skip setup',
  },
  track: { ...onward, title: 'Put the train on the track', View: SetupTrack },
  lap: {
    ...onward,
    title: 'Learn the way round',
    View: SetupLap,
    skipLabel: 'Skip the lap',
    leave: placesFromLap,
  },
  stops: {
    ...onward,
    title: 'Name the places',
    View: SetupStops,
    leave: browserTimeZone,
  },
  schedule: {
    ...onward,
    title: 'Schedule',
    View: SetupSchedule,
    forward: 'save',
    forwardLabel: 'Save',
  },
  done: {
    title: 'All set',
    View: SetupDone,
    forward: 'start',
    forwardLabel: 'Start the train',
    back: 'close',
    backLabel: 'Not now',
  },
}
