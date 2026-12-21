/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Message } from '@loconet-web-gateway/api'

/**
 * A message from the event WebSocket, or null when the frame is not JSON.
 * @param data The text frame.
 */
export default function parseMessage(data: string): Message | null {
  try {
    return JSON.parse(data) as Message
  } catch {
    return null
  }
}
