/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * The parts of the path in a hash such as `#/settings/places/2`, without any query.
 * @param hash `location.hash`.
 */
export default function pathFromHash(hash: string): string[] {
  return hash
    .replace(/^#\/?/, '')
    .split('?')[0]
    .split('/')
    .filter((part) => part !== '')
}
