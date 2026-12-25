/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageConfig } from '@loconet-web-gateway/api'
import { Button, List, StatusRow, ToggleGroup } from '@loconet-web-gateway/ui'
import { useState } from 'react'

import readLayoutJson from '../../utils/readLayoutJson'
import MapSheet from '../MapSheet'
import './jsonSheet.css'

export interface JsonSheetProps {
  layout: VillageConfig
  detents: number[]
  detent: number
  container: HTMLElement | null
  onDetentChange: (detent: number) => void
  onApply: (layout: VillageConfig) => void
  onDone: () => void
}

type JsonView = 'out' | 'in'

const VIEWS: { value: JsonView; label: string }[] = [
  { value: 'out', label: 'Layout' },
  { value: 'in', label: 'Paste' },
]

/**
 * The layout as JSON: the track pieces, buildings and scenery as the gateway saves them, to copy out, and a box to
 * paste a layout into, checked against the API's schema with what is wrong and where, applied as one change that can
 * be undone.
 */
export default function JsonSheet({
  layout,
  detents,
  detent,
  container,
  onDetentChange,
  onApply,
  onDone,
}: JsonSheetProps) {
  const [view, setView] = useState<JsonView>('out')
  const [pasted, setPasted] = useState('')
  const [copied, setCopied] = useState(false)
  const text = JSON.stringify(layout, null, 2)
  const read = pasted.trim() ? readLayoutJson(pasted) : null
  return (
    <MapSheet
      title="Layout as JSON"
      detents={detents}
      detent={detent}
      container={container}
      onDetentChange={onDetentChange}
      onDone={onDone}
    >
      <ToggleGroup
        aria-label="Copy or paste"
        value={view}
        items={VIEWS}
        size="sm"
        block
        onValueChange={setView}
      />
      {view === 'out' ? (
        <div className="json-sheet-part">
          <Button
            variant="secondary"
            size="md"
            icon={copied ? 'check' : 'copy'}
            onClick={() =>
              navigator.clipboard
                .writeText(text)
                .then(() => setCopied(true))
                .catch(() => setCopied(false))
            }
          >
            {copied ? 'Copied' : 'Copy'}
          </Button>
          <pre className="json-sheet-text">{text}</pre>
        </div>
      ) : (
        <div className="json-sheet-part">
          <textarea
            className="json-sheet-text json-sheet-paste"
            aria-label="Layout JSON to apply"
            spellCheck={false}
            value={pasted}
            onChange={(event) => setPasted(event.target.value)}
          />
          {read && read.errors.length > 0 && (
            <List header="What’s wrong">
              {read.errors.map(({ path, message }) => (
                <StatusRow
                  key={`${path}-${message}`}
                  label={path}
                  error={message}
                />
              ))}
            </List>
          )}
          <Button
            variant="primary"
            size="md"
            disabled={!read?.layout}
            onClick={() => {
              if (!read?.layout) return
              onApply(read.layout)
              setPasted('')
              setView('out')
            }}
          >
            Apply
          </Button>
        </div>
      )}
    </MapSheet>
  )
}
