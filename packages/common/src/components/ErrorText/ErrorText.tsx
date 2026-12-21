/* SPDX-License-Identifier: GPL-3.0-or-later */
import './errorText.css'

/**
 * An error message under a control, or nothing when there is no error.
 */
export default function ErrorText({ error }: { error: string | null }) {
  if (!error) return null
  return (
    <p className="error-text" role="alert">
      {error}
    </p>
  )
}
