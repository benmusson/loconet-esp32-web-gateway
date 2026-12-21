/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * Join the class names that are set, skipping false, null and undefined.
 * @param names Class names, or falsy values to leave out.
 */
export default function classNames(
  ...names: (string | false | null | undefined)[]
): string {
  return names.filter(Boolean).join(' ')
}
