/* SPDX-License-Identifier: GPL-3.0-or-later */
import { AnimatePresence, m } from 'motion/react'

import './editorNotice.css'

export interface EditorNoticeProps {
  notice: string | null
  bottom: number
}

const GAP = 20

/** A short line for what just happened, over the map just above whatever covers its bottom. */
export default function EditorNotice({ notice, bottom }: EditorNoticeProps) {
  return (
    <div className="editor-notice-place" style={{ bottom: bottom + GAP }}>
      <AnimatePresence>
        {notice && (
          <m.p
            key={notice}
            className="editor-notice"
            role="status"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {notice}
          </m.p>
        )}
      </AnimatePresence>
    </div>
  )
}
