/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { CDPSession } from '@playwright/test'

import type { ScreenFrame } from '../metrics/screenFrames.ts'

/** A running screencast; stop it to get the frames. */
export interface Screencast {
  stop: () => Promise<ScreenFrame[]>
}

/**
 * Capture every frame the compositor produces until stopped.
 * @param cdp The page's DevTools session.
 */
export async function startScreencast(cdp: CDPSession): Promise<Screencast> {
  const frames: ScreenFrame[] = []
  const capture = (event: {
    data: string
    sessionId: number
    metadata: { timestamp?: number }
  }) => {
    frames.push({
      png: Buffer.from(event.data, 'base64'),
      timestamp: event.metadata.timestamp ?? 0,
    })
    cdp
      .send('Page.screencastFrameAck', { sessionId: event.sessionId })
      .catch(() => undefined)
  }
  cdp.on('Page.screencastFrame', capture)
  await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 })
  return {
    stop: async () => {
      await cdp.send('Page.stopScreencast')
      cdp.off('Page.screencastFrame', capture)
      return frames
    },
  }
}
