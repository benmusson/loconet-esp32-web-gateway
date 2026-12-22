/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type EdgeTouches, watchEdgeTouches } from '@loconet-web-gateway/ui'

let watched: EdgeTouches | null = null

/** The app's one record of touches at the screen's edges, started on first use. */
export default function edgeTouches(): EdgeTouches {
  watched ??= watchEdgeTouches(window)
  return watched
}
