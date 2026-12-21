/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { SwitchDirection } from '@loconet-web-gateway/api'

/**
 * A small drawing of a turnout with the route it is set for drawn bold.
 */
export default function TurnoutGlyph({
  direction,
}: {
  direction: SwitchDirection | null
}) {
  return (
    <svg
      className="turnout-glyph"
      data-direction={direction ?? undefined}
      width="36"
      height="36"
      viewBox="0 0 36 36"
      fill="none"
      strokeLinecap="round"
      aria-hidden
    >
      <path className="turnout-closed" d="M5 24h26" />
      <path className="turnout-thrown" d="M5 24h8c6 0 9-12 18-12" />
    </svg>
  )
}
