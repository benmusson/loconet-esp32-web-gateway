/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsController } from '@loconet-web-gateway/api'

const HTTP_PORT = 80

/**
 * The address to save for a found controller: its host name, or its IP address when it has none, with the port when
 * it isn't 80, such as `wled-village.local` or `192.168.1.40:8080`.
 * @param controller The controller as the gateway found it.
 */
export default function controllerAddress({
  hostname,
  ip,
  port,
}: LightsController): string {
  const host = hostname || ip
  return port === HTTP_PORT ? host : `${host}:${port}`
}
