/* SPDX-License-Identifier: GPL-3.0-or-later */
const GRABBER = 20
const TOP_GAP = 12

export interface TrayLayout {
  screen: number
  safeTop: number
  sections: number[]
}

/**
 * The heights the home screen's tray rests at: its grabber and first section, then each further
 * section added in turn, never taller than the screen below the status bar. Empty until the
 * sections are measured.
 * @param layout The screen's height, the top safe area and the height of each section in turn.
 */
export default function trayDetents({
  screen,
  safeTop,
  sections,
}: TrayLayout): number[] {
  if (screen === 0 || (sections[0] ?? 0) === 0) return []
  const tallest = screen - safeTop - TOP_GAP
  const detents: number[] = []
  let height = GRABBER
  for (const section of sections) {
    height += section
    const detent = Math.min(height, tallest)
    if (section > 0 && detent > (detents.at(-1) ?? 0)) detents.push(detent)
  }
  return detents
}
