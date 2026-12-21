/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * The path of the settings, or of one of their detail pages such as `/settings/places/2`.
 * @param parts The path within the settings.
 */
export default function settingsPath(...parts: (string | number)[]): string {
  return ['/settings', ...parts].join('/')
}
