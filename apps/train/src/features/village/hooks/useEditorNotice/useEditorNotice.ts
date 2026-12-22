/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useRef, useState } from 'react'

/** A short line for what just happened, and how to show one. */
export interface EditorNotice {
  notice: string | null
  say: (text: string) => void
}

const NOTICE_MS = 2500

/** A short line for what just happened in the editor, shown for a moment, the newest in place of the last. */
export default function useEditorNotice(): EditorNotice {
  const [notice, setNotice] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  return {
    notice,
    say: (text) => {
      setNotice(text)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setNotice(null), NOTICE_MS)
    },
  }
}
