import { Button, Card, Field, Input, Progress } from '@esp32-web/ui'
import { ErrorText } from '@loconet-gateway/common'
import { useState } from 'react'
import useFirmwareUpdate from '../../hooks/useFirmwareUpdate'
import FirmwareResult from './FirmwareResult'

/**
 * Upload a firmware image, show the upload's progress and what happened after the restart.
 */
export default function FirmwareUpdate() {
  const [file, setFile] = useState<File | null>(null)
  const { update, install } = useFirmwareUpdate()
  const working = update.phase === 'uploading' || update.phase === 'restarting'

  return (
    <Card
      title="Firmware"
      description="Install an app image (.bin). If the new firmware cannot stay on the network for 15 seconds, the gateway goes back to the current one."
    >
      <Field label="Firmware image">
        <Input
          type="file"
          accept=".bin,application/octet-stream"
          disabled={working}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
      </Field>
      <div>
        <Button
          variant="primary"
          icon="upload"
          disabled={!file || working}
          onClick={() => file && install(file)}
        >
          Install
        </Button>
      </div>
      {update.phase === 'uploading' && (
        <div className="upload-progress">
          <Progress value={update.progress} aria-label="Upload progress" />
          <span className="muted">
            Uploading {Math.round(update.progress * 100)}%
          </span>
        </div>
      )}
      {update.phase === 'failed' && <ErrorText error={update.error} />}
      <FirmwareResult update={update} />
    </Card>
  )
}
