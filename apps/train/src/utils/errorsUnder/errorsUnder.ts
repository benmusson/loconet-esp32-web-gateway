/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { FormErrors } from '../formErrors'

const NEEDS_FIXING = 'Something here needs fixing.'

/**
 * The errors of the fields under a path, such as `zones.2.` for everything about the third place.
 * @param errors Every error of a form.
 * @param prefix The start of the paths to keep.
 */
export default function errorsUnder(
  errors: FormErrors,
  prefix: string
): FormErrors {
  return Object.fromEntries(
    Object.entries(errors).filter(([path]) => path.startsWith(prefix))
  )
}

/**
 * What a row that opens a page shows while anything on that page needs fixing.
 * @param errors The errors on that page.
 */
export const needsFixing = (errors: FormErrors) =>
  Object.keys(errors).length > 0 ? NEEDS_FIXING : undefined
