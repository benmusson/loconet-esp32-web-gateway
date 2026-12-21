/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * The media query list that reports whether the operating system asks for a dark theme.
 */
export default function darkSchemeQuery(): MediaQueryList {
  return window.matchMedia('(prefers-color-scheme: dark)')
}
