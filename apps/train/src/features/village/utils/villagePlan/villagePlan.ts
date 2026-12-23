/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface MapPoint {
  x: number
  y: number
}

/** The layout's size in drawing units, seen from above with the room at the bottom. */
export const PLAN_WIDTH = 800
export const PLAN_HEIGHT = 340

/** Where the snow meets the night sky behind the layout, in drawing units from the top. */
export const HORIZON = 50
