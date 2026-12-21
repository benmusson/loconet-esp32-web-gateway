/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * The hash link for a route.
 * @param route A route name.
 */
export default function hashFor(route: string): string {
  return `#/${route}`
}
