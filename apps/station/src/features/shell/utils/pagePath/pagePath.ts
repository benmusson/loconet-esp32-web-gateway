/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * The path of a page of the Command Station, with the overview at the root.
 * @param page The page id, such as `throttles`.
 */
export default function pagePath(page: string): string {
  return page === 'overview' ? '/' : `/${page}`
}
