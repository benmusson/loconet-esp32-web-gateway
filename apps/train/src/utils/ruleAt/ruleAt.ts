/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Rule, rules } from '@loconet-web-gateway/api/rules'

import ruleShape from '../ruleShape'

const FORMS: Rule[] = [
  rules.TrainConfig,
  rules.LightsConfig,
  rules.VillageConfig,
]

const isIndex = (segment: string) => segment === '*' || /^\d+$/.test(segment)

function part(rule: Rule | undefined, segment: string): Rule | undefined {
  if (!rule) return undefined
  const shape = ruleShape(rule)
  return isIndex(segment) ? shape.items : shape.properties?.[segment]
}

/**
 * The schema rule of a settings field, found by its path in the train, lights or village settings, such as
 * `zones.2.sensor` or `moments.dusk.gap_s`. An index may be written as `*`.
 * @param path The field's path.
 * @returns The rule, or undefined for a path no settings have.
 */
export default function ruleAt(path: string): Rule | undefined {
  const [first, ...rest] = path.split('.')
  const form = FORMS.find((rule) => rule.properties?.[first])
  return rest.reduce(part, part(form, first))
}
