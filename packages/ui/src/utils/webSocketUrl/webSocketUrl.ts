/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * The WebSocket URL for a path on the server that served the page.
 * @param path An absolute path such as `/api/events`.
 * @param location The page location; `https:` pages get `wss:`.
 */
export default function webSocketUrl(
  path: string,
  location: Pick<Location, 'protocol' | 'host'>
): string {
  const scheme = location.protocol === 'https:' ? 'wss' : 'ws'
  return `${scheme}://${location.host}${path}`
}
