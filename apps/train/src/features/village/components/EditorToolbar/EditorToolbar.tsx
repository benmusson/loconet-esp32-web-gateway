/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button, Icon, type IconName } from '@loconet-web-gateway/ui'

import SaveStatus from '../../../../components/SaveStatus'
import './editorToolbar.css'

/** A tool the layout editor opens from its toolbar. */
export type EditorTool = 'add' | 'draw' | 'learn' | 'json'

export interface EditorToolbarProps {
  tool: EditorTool | null
  canUndo: boolean
  canRedo: boolean
  showFit: boolean
  onTool: (tool: EditorTool | null) => void
  onUndo: () => void
  onRedo: () => void
  onFit: () => void
  onBack: () => void
}

interface ToolButtonProps {
  icon: IconName
  label: string
  pressed?: boolean
  disabled?: boolean
  onPress: () => void
}

const TOOLS: { tool: EditorTool; icon: IconName; label: string }[] = [
  { tool: 'add', icon: 'plus', label: 'Add' },
  { tool: 'draw', icon: 'pencil', label: 'Draw' },
  { tool: 'learn', icon: 'route', label: 'Learn' },
  { tool: 'json', icon: 'braces', label: 'JSON' },
]

function ToolButton({
  icon,
  label,
  pressed,
  disabled,
  onPress,
}: ToolButtonProps) {
  return (
    <button
      type="button"
      className="editor-tool"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onPress}
    >
      <Icon name={icon} size={20} />
      <span className="editor-tool-label">{label}</span>
    </button>
  )
}

/**
 * The bar along the top of the layout editor: back to the village, the title and how the latest change saved, then
 * the tools: add something, draw a new loop, learn the sections, the layout as JSON, undo and redo, and on a phone,
 * fit the whole plan in view. A tool that is open closes again from its own button.
 */
export default function EditorToolbar({
  tool,
  canUndo,
  canRedo,
  showFit,
  onTool,
  onUndo,
  onRedo,
  onFit,
  onBack,
}: EditorToolbarProps) {
  return (
    <header className="editor-toolbar">
      <div className="editor-toolbar-title-row">
        <Button variant="ghost" size="sm" icon="chevronLeft" onClick={onBack}>
          Village
        </Button>
        <h1 className="editor-toolbar-title">Layout</h1>
        <span className="editor-toolbar-save">
          <SaveStatus />
        </span>
      </div>
      <nav className="editor-toolbar-tools" aria-label="Layout tools">
        {TOOLS.map(({ tool: each, icon, label }) => (
          <ToolButton
            key={each}
            icon={icon}
            label={label}
            pressed={tool === each}
            onPress={() => onTool(tool === each ? null : each)}
          />
        ))}
        <ToolButton
          icon="rotateCcw"
          label="Undo"
          disabled={!canUndo}
          onPress={onUndo}
        />
        <ToolButton
          icon="rotateCw"
          label="Redo"
          disabled={!canRedo}
          onPress={onRedo}
        />
        {showFit && <ToolButton icon="fit" label="Fit" onPress={onFit} />}
      </nav>
    </header>
  )
}
