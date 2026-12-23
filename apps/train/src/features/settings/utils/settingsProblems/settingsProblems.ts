/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, VillageConfig } from '@loconet-web-gateway/api'
import { WEEKDAYS, weekdayName } from '@loconet-web-gateway/common'

import { FIELD_LABELS } from '../../../../utils/fieldLabels'
import fieldPattern from '../../../../utils/fieldPattern'
import type { FormErrors } from '../../../../utils/formErrors'
import buildingName from '../../../village/utils/buildingName'
import villagePath from '../../../village/utils/villagePath'
import buttonName from '../buttonName'
import placeName from '../placeName'
import settingsPath from '../settingsPath'

/** One thing to fix before the settings can be saved, and where to fix it. */
export interface SettingsProblem {
  path: string
  title: string
  message: string
  link: string | null
}

/** The settings being edited that name the places, buttons and buildings a problem is about. */
export interface ProblemSources {
  train: TrainConfig
  village: VillageConfig | null
}

interface Item {
  list: RegExp
  name: (index: number, sources: ProblemSources) => string
  link: (index: number, sources: ProblemSources) => string
}

const ITEMS: Item[] = [
  {
    list: /^zones\.(\d+)\./,
    name: (index, { train }) => placeName(train.zones[index], index + 1),
    link: (index) => settingsPath('places', index + 1),
  },
  {
    list: /^train\.functions\.(\d+)\./,
    name: (index, { train }) =>
      buttonName(train.train.functions[index], index + 1),
    link: (index) => settingsPath('buttons', index + 1),
  },
  {
    list: /^schedule\.days\.(\d+)\./,
    name: (index) => weekdayName(WEEKDAYS[index]),
    link: () => settingsPath('schedule'),
  },
  {
    list: /^buildings\.(\d+)\./,
    name: (index, { village }) => {
      const building = village?.buildings[index]
      return building ? buildingName(building) : `Building ${index + 1}`
    },
    link: (index, { village }) => villagePath(village?.buildings[index]?.id),
  },
]

const GROUPS: [RegExp, string][] = [
  [/^moments\.dusk\./, 'Dusk'],
  [/^moments\.lights_out\./, 'Lights out'],
  [/^moments\.night_life\./, 'Night life'],
  [/^moments\.house_party\./, 'House party'],
  [/^location\./, 'Village location'],
  [/^wled\./, 'Light Controller'],
]

const PAGES: [RegExp, string][] = [
  [/^schedule\.time_zone$/, settingsPath('clock')],
  [/^schedule\./, settingsPath('schedule')],
  [/^timetable\.dwell_/, settingsPath('timetable')],
  [/^timetable\./, settingsPath('timetable', 'speeds')],
  [/^train\./, settingsPath('train')],
  [/^zones/, settingsPath('places')],
  [/^wled\./, settingsPath('controller')],
  [/^(moments|location)\./, settingsPath('lights', 'moments')],
  [/^buildings$/, settingsPath('lights')],
  [/^(track|scenery)/, villagePath()],
]

const lowerFirst = (label: string) =>
  /^[A-Z](?![A-Z])/.test(label)
    ? label.charAt(0).toLowerCase() + label.slice(1)
    : label

function fieldWords(path: string): string {
  return FIELD_LABELS[fieldPattern(path)] ?? path.split('.').at(-1) ?? path
}

function itemProblem(
  path: string,
  message: string,
  sources: ProblemSources
): SettingsProblem | null {
  for (const item of ITEMS) {
    const match = item.list.exec(path)
    if (!match) continue
    const index = Number(match[1])
    return {
      path,
      title: `${item.name(index, sources)}: ${lowerFirst(fieldWords(path))}`,
      message,
      link: item.link(index, sources),
    }
  }
  return null
}

function fieldProblem(path: string, message: string): SettingsProblem {
  const group = GROUPS.find(([pattern]) => pattern.test(path))?.[1]
  const label = FIELD_LABELS[fieldPattern(path)] ?? path
  return {
    path,
    title: group ? `${group}: ${lowerFirst(fieldWords(path))}` : label,
    message,
    link: PAGES.find(([pattern]) => pattern.test(path))?.[1] ?? null,
  }
}

/**
 * The problems that stop the settings saving, in words, each with the page to fix it on: a place, button, day or
 * building named first, a moment or the Light Controller before its setting.
 * @param errors The errors of the settings being edited, the train's from `validateConfig`.
 * @param sources The train settings and the village being edited.
 */
export default function settingsProblems(
  errors: FormErrors,
  sources: ProblemSources
): SettingsProblem[] {
  return Object.entries(errors).map(
    ([path, message]) =>
      itemProblem(path, message, sources) ?? fieldProblem(path, message)
  )
}
