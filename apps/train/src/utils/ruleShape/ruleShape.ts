/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Rule } from '@loconet-web-gateway/api/rules'

/**
 * The rule that holds a value's parts: the rule itself, or for a choice such as a value or null, the option with
 * properties or items.
 * @param rule The rule to look into.
 */
export default function ruleShape(rule: Rule): Rule {
  return rule.anyOf?.find((option) => option.properties || option.items) ?? rule
}
