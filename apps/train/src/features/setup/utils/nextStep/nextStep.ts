/* SPDX-License-Identifier: GPL-3.0-or-later */
export const WIZARD_STEPS = [
  'welcome',
  'track',
  'lap',
  'stops',
  'schedule',
  'done',
] as const
export type WizardStep = (typeof WIZARD_STEPS)[number]

/**
 * The step after this one, or null on the last step.
 * @param step The current step.
 */
export default function nextStep(step: WizardStep): WizardStep | null {
  return WIZARD_STEPS[WIZARD_STEPS.indexOf(step) + 1] ?? null
}
