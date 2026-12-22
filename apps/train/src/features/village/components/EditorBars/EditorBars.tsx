/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button, ToggleGroup } from '@loconet-web-gateway/ui'
import { AnimatePresence, m } from 'motion/react'
import type { ReactNode } from 'react'

import SaveStatus from '../../../../components/SaveStatus'
import type { EditorUndo } from '../../utils/editorTab'
import './editorBars.css'

/** The layout editor's tabs, sharing one map. */
export type LayoutTab = 'track' | 'buildings' | 'scenery'

export interface EditorBarsProps {
  tab: LayoutTab
  notice: string | null
  tools: ReactNode
  covered: number
  undo: EditorUndo | null
  onTab: (tab: LayoutTab) => void
  onBack: () => void
}

const TABS: { value: LayoutTab; label: string }[] = [
  { value: 'track', label: 'Track' },
  { value: 'buildings', label: 'Buildings' },
  { value: 'scenery', label: 'Scenery' },
]

const NOTICE_GAP = 20

/**
 * The bars over the village's map: back to the village, the title and how the latest change saved along the top with
 * the Track, Buildings and Scenery tabs below them, what the open tab offers along the bottom while it offers something, and a
 * short line for what just happened just above whatever covers the bottom, and Undo below the tabs when the open tab
 * can take changes back.
 */
export default function EditorBars({
  tab,
  notice,
  tools,
  covered,
  undo,
  onTab,
  onBack,
}: EditorBarsProps) {
  return (
    <>
      <header className="village-editor-top">
        <Button variant="ghost" size="sm" icon="chevronLeft" onClick={onBack}>
          Village
        </Button>
        <h1 className="village-editor-title">Layout</h1>
        <span className="village-editor-save">
          <SaveStatus />
        </span>
        <div className="village-editor-tabs">
          <ToggleGroup
            aria-label="What to lay out"
            value={tab}
            items={TABS}
            size="sm"
            block
            onValueChange={onTab}
          />
        </div>
      </header>
      <div
        className="village-editor-messages"
        style={{ bottom: covered + NOTICE_GAP }}
      >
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
      {undo && (
        <Button
          className="village-editor-undo"
          variant="secondary"
          size="md"
          icon="rotateCcw"
          disabled={!undo.canUndo}
          onClick={undo.onUndo}
        >
          Undo
        </Button>
      )}
      {tools && <footer className="village-editor-bottom">{tools}</footer>}
    </>
  )
}
