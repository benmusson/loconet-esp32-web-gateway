/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface SetupProgressProps {
  step: number
  steps: number
}

/**
 * A thin bar along the top in one segment per step, lit up to the step on screen.
 */
export default function SetupProgress({ step, steps }: SetupProgressProps) {
  return (
    <div className="setup-top">
      <div
        className="setup-progress"
        role="progressbar"
        aria-label="Setup"
        aria-valuemin={1}
        aria-valuemax={steps}
        aria-valuenow={step + 1}
        aria-valuetext={`Step ${step + 1} of ${steps}`}
      >
        {Array.from({ length: steps }, (_, index) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: the segments are fixed
            key={index}
            className="setup-progress-segment"
            data-lit={index <= step || undefined}
          />
        ))}
      </div>
    </div>
  )
}
