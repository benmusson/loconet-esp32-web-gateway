import type { Check } from './types.ts'

/**
 * Whether a check is within its budget. Values a browser could not measure pass.
 * @param check The check.
 */
export const withinBudget = (check: Check) =>
  check.value === null || check.value <= check.limit

/**
 * Build checks from measured values and their budgets.
 * @param values The measured values by name.
 * @param limits The budget for each.
 */
export function checksFor<Name extends string>(
  values: Record<Name, number | null>,
  limits: Record<Name, number>
): Check[] {
  return (Object.keys(limits) as Name[]).map((name) => ({
    name,
    value: values[name],
    limit: limits[name],
  }))
}
