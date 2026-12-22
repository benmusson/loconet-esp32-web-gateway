/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button } from '@loconet-web-gateway/ui'
import { AnimatePresence, m } from 'motion/react'
import type { ReactNode } from 'react'

import PendingActions from '../../../../components/PendingActions'

import './editorBars.css'

export interface EditorBarsProps {
  pending: boolean
  saving: boolean
  wrong: boolean
  canUndo: boolean
  notice: string | null
  tools: boolean
  error: ReactNode
  onBack: () => void
  onSave: () => void
  onUndo: () => void
  onAdd: () => void
}

/**
 * The bars over the village being arranged: back to the village, the title and the changes waiting for Save along
 * the top, Undo and "Add a building" along the bottom while no building's card is open, and a short line between
 * them for what just happened.
 */
export default function EditorBars({
  pending,
  saving,
  wrong,
  canUndo,
  notice,
  tools,
  error,
  onBack,
  onSave,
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
          <PendingActions
            pending={pending}
            saving={saving}
            disabled={wrong}
            onSave={onSave}
          />
        </span>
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
