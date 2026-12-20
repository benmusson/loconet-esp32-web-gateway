import { useMemo, useState } from 'react'
import { useStore, type PacketEntry } from '../store'
import { Badge, Button, Card, Input, Table, ToggleGroup } from '../ui'
import page from './page.module.css'
import { Empty, Section } from './Section'

type DirFilter = 'all' | 'rx' | 'tx'

function decoded(data: Record<string, unknown>): string {
  return Object.entries(data)
    .map(([k, v]) => `${k}=${typeof v === 'object' ? JSON.stringify(v) : String(v)}`)
    .join('  ')
}

export function MonitorView() {
  const { packets, dispatch } = useStore()
  const [filter, setFilter] = useState('')
  const [dir, setDir] = useState<DirFilter>('all')
  const [frozen, setFrozen] = useState<PacketEntry[] | null>(null)

  const source = frozen ?? packets
  const rows = useMemo(() => {
    const f = filter.trim().toLowerCase()
    return source.filter((p) => {
      if (dir !== 'all' && p.dir !== dir) return false
      if (!f) return true
      return `${p.opcode} ${p.name ?? ''} ${p.raw} ${decoded(p.data)}`.toLowerCase().includes(f)
    })
  }, [source, filter, dir])

  return (
    <div className={page.page}>
      <Section
        title="LocoNet monitor"
        description={`Live packets, newest first. ${packets.length} kept in this browser.`}
        actions={
          <>
            <Button
              size="sm"
              variant="outline"
              icon={frozen ? 'play' : 'pause'}
              onClick={() => setFrozen(frozen ? null : packets)}
            >
              {frozen ? 'Resume' : 'Pause'}
            </Button>
            <Button
              size="sm"
              variant="outline"
              icon="trash"
              onClick={() => {
                dispatch({ type: 'clear-packets' })
                setFrozen(frozen && [])
              }}
            >
              Clear
            </Button>
          </>
        }
      >
        <div className={page.row} style={{ marginBottom: 12 }}>
          <Input
            className={page.grow}
            placeholder="Filter: opcode, name, address, bytes…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Filter packets"
          />
          <ToggleGroup
            size="sm"
            aria-label="Direction"
            value={dir}
            onValueChange={setDir}
            items={[
              { value: 'all', label: 'All' },
              { value: 'rx', label: 'Received' },
              { value: 'tx', label: 'Sent' },
            ]}
          />
        </div>

        {rows.length === 0 ? (
          <Empty>{source.length === 0 ? 'Waiting for LocoNet traffic…' : 'No packets match the filter.'}</Empty>
        ) : (
          <Card size="sm">
            <Table
              compact
              maxHeight="65vh"
              head={
                <>
                  <th>Time</th>
                  <th />
                  <th>Message</th>
                  <th>Decoded</th>
                  <th>Bytes</th>
                </>
              }
            >
              {rows.map((p) => (
                <tr key={p.id}>
                  <td className={page.muted}>{new Date(p.received).toLocaleTimeString()}</td>
                  <td>
                    <Badge variant={p.dir === 'tx' ? 'info' : 'outline'}>{p.dir}</Badge>
                  </td>
                  <td>
                    <strong>{p.name?.replace(/^OPC_/, '') ?? 'Unknown'}</strong>{' '}
                    <span className={page.muted}>{p.opcode}</span>
                  </td>
                  <td data-wrap className={page.mono}>
                    {decoded(p.data)}
                  </td>
                  <td className={page.mono}>{p.raw}</td>
                </tr>
              ))}
            </Table>
          </Card>
        )}
      </Section>
    </div>
  )
}
