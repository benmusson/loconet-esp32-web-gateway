/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button } from '@esp32-web/ui'
import StationIcon from '../../components/StationIcon'

export interface LogViewerProps {
  text: string | undefined
  loading: boolean
  onLoad: () => void
}

/**
 * The gateway log in a scrolling box with buttons to reload and save it.
 */
export default function LogViewer({ text, loading, onLoad }: LogViewerProps) {
  const save = () => {
    if (!text) return
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
    link.download = 'gateway-log.txt'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <div className="log-viewer">
      <div className="log-viewer-bar">
        <span className="log-viewer-title">
          <StationIcon name="code" size={14} />
          Log
        </span>
        <Button
          size="xs"
          variant="ghost"
          icon="refresh"
          disabled={loading}
          onClick={onLoad}
        >
          {text === undefined ? 'Load' : 'Reload'}
        </Button>
        {text && (
          <Button size="xs" variant="ghost" icon="download" onClick={save}>
            Save
          </Button>
        )}
      </div>
      {text === undefined ? (
        <p className="log-viewer-empty">
          {loading
            ? 'Loading the log.'
            : 'Load the log to read what the gateway did recently.'}
        </p>
      ) : (
        <pre className="system-log">{text || 'The log is empty.'}</pre>
      )}
    </div>
  )
}
