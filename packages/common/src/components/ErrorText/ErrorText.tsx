/* SPDX-License-Identifier: GPL-3.0-or-later */
import { errorMessage } from '@loconet-web-gateway/ui'

import './errorText.css'

/**
 * An error message under a control, or nothing when there is no error.
 * @param error A message, a thrown error such as a failed query's or mutation's, or nothing.
 */
export default function ErrorText({ error }: { error: unknown }) {
  if (!error) return null
  return (
    <p className="error-text" role="alert">
      {errorMessage(error)}
    </p>
  )
}
