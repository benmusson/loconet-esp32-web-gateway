/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { VillageLights } from '@loconet-web-gateway/api'

import { blinkId, effectId } from './effects.ts'
import { houseLit } from './state.ts'
import {
  BOUNDS,
  CLEAR,
  type Lights,
  LOOK,
  MESSAGE_LIMIT,
  ON,
  TRANSITION,
} from './types.ts'

const prefix = (fade: number) => `{"on":true,"tt":${fade},"seg":[`
const SUFFIX = ']}'
const FLASH_COLOR = [255, 255, 255, 255]
const FLASH_BRIGHTNESS = 255
const FLASH_SPEED = 255
const SPEED = 128
const INTENSITY = 128

interface LookParts {
  brightness: number
  color: number[]
  effect: number
  speed: number
}

const bounds = ({ first_led, led_count }: VillageLights) =>
  `,"start":${first_led},"stop":${first_led + led_count},"grp":1,"spc":0,"of":0`

const look = ({ brightness, color, effect, speed }: LookParts) =>
  `,"bri":${brightness},"col":[[${color.join(',')}]],"fx":${effect},"sx":${speed},"ix":${INTENSITY}`

function houseLook(lights: Lights, id: number, finding: boolean): LookParts {
  if (finding) {
    const effect = blinkId(lights.effects)
    return {
      brightness: FLASH_BRIGHTNESS,
      color: FLASH_COLOR,
      effect,
      speed: FLASH_SPEED,
    }
  }
  const house = lights.config.houses[id].lights.look
  return {
    brightness: house.brightness,
    color: house.color,
    effect: lights.partyEffect[id] ?? effectId(lights.effects, house.effect),
    speed: SPEED,
  }
}

function segmentItem(lights: Lights, id: number, flags: number): string {
  if (flags & CLEAR) return `{"id":${id},"stop":0}`
  const house = lights.config.houses[id].lights
  const finding = lights.findUntil[id] !== null
  const on = finding || houseLit(lights, id)
  return [
    `{"id":${id}`,
    flags & BOUNDS ? bounds(house) : '',
    flags & ON ? `,"on":${on}` : '',
    flags & LOOK ? look(houseLook(lights, id, finding)) : '',
    '}',
  ].join('')
}

function sendOrder(lights: Lights, fade: number): number[] {
  const ids = lights.pending.map((_, id) => id)
  const setUp = ids.filter(
    (id) =>
      lights.pending[id] &&
      !(lights.pending[id] & CLEAR) &&
      (lights.fade[id] ?? TRANSITION) === fade
  )
  const cleared = ids.filter((id) => lights.pending[id] & CLEAR).reverse()
  return [...setUp, ...cleared]
}

function firstFade(lights: Lights): number {
  const id = lights.pending.findIndex((flags) => flags && !(flags & CLEAR))
  return id < 0 ? TRANSITION : (lights.fade[id] ?? TRANSITION)
}

/**
 * The next message for the board, holding as many waiting changes as fit in MESSAGE_LIMIT bytes,
 * in order: houses by segment with the first one's fade, then unused segments from the last down. The changes it holds are
 * no longer waiting. Null when nothing waits.
 * @param lights The lights.
 */
export function nextMessage(lights: Lights): string | null {
  const fade = firstFade(lights)
  const start = prefix(fade)
  const items: string[] = []
  let length = start.length + SUFFIX.length
  for (const id of sendOrder(lights, fade)) {
    const item = segmentItem(lights, id, lights.pending[id])
    const added = item.length + (items.length > 0 ? 1 : 0)
    if (length + added > MESSAGE_LIMIT) break
    items.push(item)
    length += added
    lights.pending[id] = 0
  }
  return items.length === 0 ? null : `${start}${items.join(',')}${SUFFIX}`
}
