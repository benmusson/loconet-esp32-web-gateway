/* SPDX-License-Identifier: GPL-3.0-or-later */
import inlineCode from '../../utils/inlineCode'

/**
 * Text with `backtick` spans shown as code.
 */
export default function RichText({ text }: { text: string }) {
  return (
    <>
      {inlineCode(text).map((part) =>
        part.code ? (
          <code key={part.start}>{part.text}</code>
        ) : (
          <span key={part.start}>{part.text}</span>
        )
      )}
    </>
  )
}
