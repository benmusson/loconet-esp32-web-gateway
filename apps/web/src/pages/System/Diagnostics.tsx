import { Alert, Button, Card, LinkButton, useAsyncAction } from '@esp32-web/ui'
import { useState } from 'react'

import { crashDumpUrl, gateway } from '../../api'
import ErrorText from '../../components/ErrorText'
import useGateway from '../../hooks/useGateway'

/**
 * Restart, the recent log and the crash dump.
 */
export default function Diagnostics() {
  const crashDump = useGateway((state) => state.status?.system.crash_dump)
  const [log, setLog] = useState<string | null>(null)
  const [dumpDeleted, setDumpDeleted] = useState(false)
  const [restarting, setRestarting] = useState(false)
  const { busy, error, run } = useAsyncAction()
  const showDump = crashDump && !dumpDeleted

  const restart = () => {
    if (!window.confirm('Restart the gateway? Locos keep running.')) return
    run(async () => {
      await gateway.restart()
      setRestarting(true)
    })
  }

  return (
    <Card
      title="Diagnostics"
      actions={
        <Button size="sm" icon="rotateCcw" disabled={busy} onClick={restart}>
          Restart
        </Button>
      }
    >
      {restarting && (
        <Alert title="The gateway is restarting">
          This page reconnects by itself.
        </Alert>
      )}
      {showDump && (
        <Alert
          tone="warning"
          title="The gateway saved a crash dump"
          actions={
            <>
              <LinkButton
                size="sm"
                icon="download"
                href={crashDumpUrl}
                download="crash-dump.elf"
              >
                Download
              </LinkButton>
              <Button
                size="sm"
                icon="trash"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    await gateway.deleteCrashDump()
                    setDumpDeleted(true)
                  })
                }
              >
                Delete
              </Button>
            </>
          }
        >
          Read it with <code>idf.py coredump-info -c crash-dump.elf</code> and
          the .elf of the firmware that crashed.
        </Alert>
      )}
      <div>
        <Button
          size="sm"
          icon="refresh"
          disabled={busy}
          onClick={() => run(async () => setLog(await gateway.getLog()))}
        >
          {log === null ? 'Show log' : 'Reload log'}
        </Button>
      </div>
      {log !== null && (
        <pre className="system-log">{log || 'The log is empty.'}</pre>
      )}
      <ErrorText error={error} />
    </Card>
  )
}
