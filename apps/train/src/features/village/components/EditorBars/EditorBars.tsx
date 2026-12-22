/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button } from '@loconet-web-gateway/ui'
import { AnimatePresence, m } from 'motion/react'
import type { ReactNode } from 'react'

import './editorBars.css'

export interface EditorBarsProps {
  dirty: boolean
  saved: boolean
  saving: boolean
  savedAt: number | null
  wrong: boolean
  canUndo: boolean
  notice: string | null
  tools: boolean
  error: ReactNode
  onClose: () => void
  onSave: () => void
  onUndo: () => void
  onAdd: () => void
}

/**
 * The editor's bars over the village: Close, the title and Save along the top, Undo and "Add a building" along the
 * bottom while no building's sheet is open, and a short line between them for what just happened.
 */
export default function EditorBars({
  dirty,
  saved,
  saving,
  savedAt,
  wrong,
  canUndo,
  notice,
  tools,
  error,
  onClose,
  onSave,
  onUndo,
  onAdd,
}: EditorBarsProps) {
  const justSaved = savedAt !== null && !dirty
  const label = saving ? 'Saving…' : justSaved && saved ? 'Saved' : 'Save'
  return (
    <>
      <header className="village-editor-top">
        <Button variant="ghost" size="sm" icon="x" onClick={onClose}>
          Close
        </Button>
        <h1 className="village-editor-title">Arrange</h1>
        <Button
          variant="primary"
          size="sm"
          icon={label === 'Saved' ? 'check' : undefined}
          disabled={saving || wrong || (saved && !dirty)}
          onClick={onSave}
        >
          {label}
        </Button>
      </header>
      <div className="village-editor-messages">
        {error}
        <AnimatePresence>
          {notice && (
            <m.p
              key={notice}
              className="village-editor-notice"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {notice}
            </m.p>
          )}
        </AnimatePresence>
      </div>
      {tools && (
        <footer className="village-editor-bottom">
          <Button
            variant="secondary"
            size="lg"
            icon="rotateCcw"
            disabled={!canUndo}
            onClick={onUndo}
          >
            Undo
          </Button>
          <Button variant="primary" size="lg" icon="plus" onClick={onAdd}>
            Add a building
          </Button>
        </footer>
      )}
    </>
  )
}
