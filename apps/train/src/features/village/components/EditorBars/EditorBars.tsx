/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button } from '@loconet-web-gateway/ui'
import { AnimatePresence, m } from 'motion/react'
import SaveStatus from '../../../../components/SaveStatus'

import './editorBars.css'

export interface EditorBarsProps {
  canUndo: boolean
  notice: string | null
  tools: boolean
  onBack: () => void
  onUndo: () => void
  onAdd: () => void
}

/**
 * The bars over the village's map: back to the village, the title and how the latest change saved along the top,
 * Undo and "Add a building" along the bottom while no building's sheet is open, and a short line between them for
 * what just happened.
 */
export default function EditorBars({
  canUndo,
  notice,
  tools,
  onBack,
  onUndo,
  onAdd,
}: EditorBarsProps) {
  return (
    <>
      <header className="village-editor-top">
        <Button variant="ghost" size="sm" icon="chevronLeft" onClick={onBack}>
          Village
        </Button>
        <h1 className="village-editor-title">Arrange</h1>
        <span className="village-editor-save">
          <SaveStatus />
        </span>
      </header>
      <div className="village-editor-messages">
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
