/* SPDX-License-Identifier: GPL-3.0-or-later */
import flipIn from '../../utils/flipIn'
import './splitFlap.css'

/**
 * Text on split-flap tiles, like an old station board. Each tile flips when its letter changes.
 * Decorative: give the surrounding text its own accessible wording.
 */
export default function SplitFlap({
  text,
  length,
}: {
  text: string
  length: number
}) {
  const padded = text.toUpperCase().padEnd(length, ' ')
  const tiles = Array.from({ length }, (_, place) => ({
    id: `${place}-${padded[place]}`,
    letter: padded[place],
  }))
  return (
    <span className="split-flap" aria-hidden>
      {tiles.map((tile) => (
        <span key={tile.id} ref={flipIn} className="split-flap-tile">
          {tile.letter}
        </span>
      ))}
    </span>
  )
}
