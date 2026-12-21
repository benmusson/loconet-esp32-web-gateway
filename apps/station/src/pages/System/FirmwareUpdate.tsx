/* SPDX-License-Identifier: GPL-3.0-or-later */

import { ErrorText } from '@loconet-web-gateway/common'
import { Button, Card, Progress } from '@loconet-web-gateway/ui'
import { useState } from 'react'

import StationIcon from '../../components/StationIcon'
import useFirmwareUpdate from '../../features/system/hooks/useFirmwareUpdate'
import firmwareStep, {
  FIRMWARE_STEPS,
} from '../../features/system/utils/firmwareStep'
import formatBytes from '../../features/system/utils/formatBytes'
import latestRelease from '../../features/system/utils/latestRelease'
import useGateway from '../../hooks/useGateway'
import FirmwareResult from './FirmwareResult'

/**
 * Pick a firmware image, upload it, and follow the gateway through its restart and check.
 */
export default function FirmwareUpdate() {
  const [file, setFile] = useState<File | null>(null)
  const { update, install, reset } = useFirmwareUpdate()
  const version = useGateway((state) => state.status?.firmware.version)
  const working = update.phase === 'uploading' || update.phase === 'restarting'
  const step = firmwareStep(update)

  return (
    <Card
      title="Firmware"
      description="Install an app image (.bin). If the new firmware cannot stay on the network for 15 seconds, the gateway goes back to the current one."
    >
      <label className="firmware-drop" data-disabled={working || undefined}>
        <input
          type="file"
          className="visually-hidden"
          accept=".bin,application/octet-stream"
          disabled={working}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null)
            reset()
          }}
        />
        <StationIcon name="upload" size={20} />
        {file ? (
          <span className="firmware-file">
            <strong>{file.name}</strong>
            <span className="muted">{formatBytes(file.size)}</span>
          </span>
        ) : (
          <span className="firmware-file">
            <strong>Choose a firmware image</strong>
            <span className="muted">Running {version ?? 'unknown'} now</span>
          </span>
        )}
      </label>
      {step !== null && (
        <ol className="firmware-steps">
          {FIRMWARE_STEPS.map((label, index) => (
            <li
              key={label}
              data-state={
                index < step.index
                  ? 'done'
                  : index === step.index
                    ? step.state
                    : undefined
              }
            >
              <span className="firmware-step-dot" aria-hidden>
                {index < step.index ? (
                  <StationIcon name="check" size={12} />
                ) : (
                  index + 1
                )}
              </span>
              {label}
            </li>
          ))}
        </ol>
      )}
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
      <div className="firmware-actions">
        <Button
          variant="primary"
          icon="upload"
          disabled={!file || working}
          onClick={() => file && install(file)}
        >
          Install
        </Button>
        <a
          className="muted"
          href={latestRelease}
          target="_blank"
          rel="noreferrer"
        >
          Latest release on GitHub
        </a>
      </div>
    </Card>
  )
}
