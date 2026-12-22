/* SPDX-License-Identifier: GPL-3.0-or-later */

/** The stand-in board's own page: every LED in its live colour, houses drawn as rings. */
export const wledPage = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Village lights (simulated)</title>
<style>
  body { margin: 0; padding: 16px; background: #11141a; color: #d8dce3; font: 14px system-ui, sans-serif; }
  h1 { font-size: 18px; margin: 0 0 4px; }
  p { margin: 0 0 16px; color: #8b93a1; }
  #village { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-end; }
  .block { display: grid; gap: 4px; justify-items: center; }
  .label { font-size: 11px; color: #8b93a1; }
  .label[data-on="true"] { color: #ffd27a; }
  .ring { position: relative; width: 64px; height: 64px; }
  .ring .led { position: absolute; }
  .strip { display: flex; flex-wrap: wrap; gap: 3px; max-width: 420px; }
  .led { width: 12px; height: 12px; border-radius: 50%; background: #222; box-shadow: 0 0 0 1px #000 inset; }
</style>
</head>
<body>
<h1>Village lights (simulated WLED)</h1>
<p id="summary">Connecting…</p>
<div id="village"></div>
<script>
const village = document.getElementById('village')
const summary = document.getElementById('summary')
let state = null
let effects = []
let layout = ''
const leds = []

fetch('/json/eff').then((response) => response.json()).then((names) => { effects = names })

function segmentAt(index) {
  return state.seg.find((segment) => index >= segment.start && index < segment.stop) || null
}

function blockKey() {
  return state.seg.map((segment) => segment.start + '-' + segment.stop + '-' + segment.on).join('|')
}

function ringSpot(position) {
  if (position === 0) return [26, 26]
  const angle = ((position - 1) / 6) * Math.PI * 2 - Math.PI / 2
  return [26 + Math.cos(angle) * 22, 26 + Math.sin(angle) * 22]
}

function addLed(parent, index, spot) {
  const led = document.createElement('span')
  led.className = 'led'
  led.title = 'LED ' + index
  if (spot) { led.style.left = spot[0] + 'px'; led.style.top = spot[1] + 'px' }
  parent.append(led)
  leds[index] = led
}

function addBlock(text, on, fill) {
  const block = document.createElement('div')
  block.className = 'block'
  const label = document.createElement('span')
  label.className = 'label'
  label.dataset.on = String(on)
  label.textContent = text
  fill(block)
  block.append(label)
  village.append(block)
}

function build() {
  village.replaceChildren()
  const count = state.seg.reduce((most, segment) => Math.max(most, segment.stop), 224)
  let index = 0
  while (index < count) {
    const segment = segmentAt(index)
    if (segment && segment.start === index && segment.len === 7) {
      addBlock('Segment ' + segment.id + (segment.on ? ' on' : ' off'), segment.on, (block) => {
        const ring = document.createElement('div')
        ring.className = 'ring'
        for (let position = 0; position < 7; position++) addLed(ring, index + position, ringSpot(position))
        block.append(ring)
      })
      index += 7
      continue
    }
    const from = index
    while (index < count) {
      const next = segmentAt(index)
      if (next && next.start === index && next.len === 7) break
      index++
    }
    const owner = segmentAt(from)
    const text = 'LEDs ' + from + '–' + (index - 1) + (owner && owner.len !== 7 ? ' · segment ' + owner.id + (owner.on ? ' on' : ' off') : '')
    addBlock(text, Boolean(owner && owner.on), (block) => {
      const strip = document.createElement('div')
      strip.className = 'strip'
      for (let led = from; led < index; led++) addLed(strip, led, null)
      block.append(strip)
    })
  }
}

function shade(segment, index, now) {
  if (!state.on || !segment || !segment.on) return '#222'
  const [r, g, b, w] = segment.col[0]
  let level = (segment.bri / 255) * (state.bri / 255)
  const effect = effects[segment.fx]
  if (effect === 'Blink' && Math.floor(now / 250) % 2) return '#222'
  if (effect && effect.startsWith('Candle')) level *= 0.75 + 0.25 * Math.sin(now / 90 + index * 1.7) * Math.sin(now / 37 + index)
  const lift = Math.max(0.25, Math.sqrt(level))
  const channel = (value) => Math.min(255, Math.round((value + w * 0.8) * lift))
  return 'rgb(' + channel(r) + ',' + channel(g) + ',' + channel(b) + ')'
}

function paint() {
  if (state) {
    const now = Date.now()
    leds.forEach((led, index) => { led.style.background = shade(segmentAt(index), index, now) })
  }
  requestAnimationFrame(paint)
}

function connect() {
  const socket = new WebSocket('ws://' + location.host + '/ws')
  socket.onmessage = (event) => {
    state = JSON.parse(event.data).state
    summary.textContent = (state.on ? 'On' : 'Off') + ' · brightness ' + state.bri + ' · ' + state.seg.length + ' segments'
    if (blockKey() !== layout) { layout = blockKey(); build() }
  }
  socket.onclose = () => { summary.textContent = 'Disconnected, retrying…'; setTimeout(connect, 1000) }
}

connect()
paint()
</script>
</body>
</html>
`
