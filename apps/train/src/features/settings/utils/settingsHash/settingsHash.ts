/* SPDX-License-Identifier: GPL-3.0-or-later */
import { hashFor } from '@loconet-web-gateway/ui'

/**
 * The link to the settings, or to one of their detail pages such as `#/settings/places/2`.
 * @param parts The path within the settings.
 */
export default function settingsHash(...parts: (string | number)[]): string {
  return hashFor(['settings', ...parts].join('/'))
}
