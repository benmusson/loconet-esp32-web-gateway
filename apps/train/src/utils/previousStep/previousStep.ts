import { WIZARD_STEPS, type WizardStep } from '../nextStep'

/**
 * The step before this one, or null on the first step.
 * @param step The current step.
 */
export default function previousStep(step: WizardStep): WizardStep | null {
  return WIZARD_STEPS[WIZARD_STEPS.indexOf(step) - 1] ?? null
}
