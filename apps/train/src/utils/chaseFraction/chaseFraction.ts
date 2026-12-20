import type { Direction } from '@loconet-gateway/api'

const FAR_BEHIND = 0.25

function chaseForward(
  shown: number,
  target: number,
  elapsedMs: number,
  smoothingMs: number
): number {
  const ahead = (((target - shown) % 1) + 1) % 1
  const behind = 1 - ahead
  if (ahead === 0) return target
  if (behind < FAR_BEHIND && behind < ahead) return shown
  if (ahead > FAR_BEHIND) return target
  const step = ahead * (1 - Math.exp(-elapsedMs / smoothingMs))
  return (shown + step) % 1
}

/**
 * The next drawn position of a train that follows a target position smoothly, only in the way
 * it is heading. A target slightly behind (a cautious estimate) holds the train still; a target
 * far away, such as after a reconnect, moves it there at once.
 * @param shown Where the train is drawn now, as a fraction of the loop.
 * @param target Where it should be, as a fraction of the loop.
 * @param elapsedMs Time since the last frame.
 * @param direction Forward follows the loop's order, reverse the other way.
 * @param smoothingMs How quickly to catch up: about two thirds of the way in this time.
 */
export default function chaseFraction(
  shown: number,
  target: number,
  elapsedMs: number,
  direction: Direction = 'forward',
  smoothingMs = 200
): number {
  if (direction === 'forward') {
    return chaseForward(shown, target, elapsedMs, smoothingMs)
  }
  const mirrored = chaseForward(1 - shown, 1 - target, elapsedMs, smoothingMs)
  return (1 - mirrored) % 1
}
