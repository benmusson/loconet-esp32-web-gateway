/* SPDX-License-Identifier: GPL-3.0-or-later */

import {
  crashDumpUrl,
  ErrorText,
  gateway,
  logQuery,
} from '@loconet-web-gateway/common'
import { Alert, Button, Card, LinkButton } from '@loconet-web-gateway/ui'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import useGateway from '../../hooks/useGateway'
import LogViewer from './LogViewer'

/**
 * Restart, the recent log and the crash dump.
 */
export default function Diagnostics() {
  const crashDump = useGateway((state) => state.status?.system.crash_dump)
  const log = useQuery(logQuery)
  const [dumpDeleted, setDumpDeleted] = useState(false)
  const [restarting, setRestarting] = useState(false)
  const restartGateway = useMutation({
    mutationFn: () => gateway.restart(),
    onSuccess: () => setRestarting(true),
  })
  const deleteDump = useMutation({
    mutationFn: () => gateway.deleteCrashDump(),
    onSuccess: () => setDumpDeleted(true),
  })
  const busy = restartGateway.isPending || deleteDump.isPending
  const showDump = crashDump && !dumpDeleted

  const restart = () => {
    if (!window.confirm('Restart the gateway? Locos keep running.')) return
    restartGateway.mutate()
  }

  return (
    <Card
      title="Diagnostics"
      description="The gateway's recent log, its crash dump if it saved one, and a restart."
      actions={
        <Button size="sm" icon="rotateCcw" disabled={busy} onClick={restart}>
          Restart gateway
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
                onClick={() => deleteDump.mutate()}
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
      <LogViewer
        text={log.data}
        loading={log.isFetching}
        onLoad={() => log.refetch()}
      />
      <ErrorText
        error={restartGateway.error ?? deleteDump.error ?? log.error}
      />
    </Card>
  )
}
