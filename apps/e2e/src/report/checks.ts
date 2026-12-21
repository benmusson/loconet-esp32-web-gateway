/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Check } from './types.ts'

/**
 * Whether a check is within its budget. Values a browser could not measure pass.
 * @param check The check.
 */
export const withinBudget = (check: Check) =>
  check.value === null || check.value <= check.limit

/**
 * Build a check for each budget from the values measured.
 * @param values The measured values by name, null where the browser could not measure one.
 * @param limits The budgets by name.
 */
export function checksFor<Limits extends Record<string, number>>(
  values: Record<keyof Limits, number | null>,
  limits: Limits
): Check[] {
  return Object.entries(limits).map(([name, limit]) => ({
    name,
    value: values[name],
    limit,
  }))
}
