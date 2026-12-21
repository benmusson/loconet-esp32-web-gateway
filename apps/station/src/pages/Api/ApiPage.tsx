/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button, Input, Section, useDelayedFlag } from '@loconet-web-gateway/ui'
import { useQuery } from '@tanstack/react-query'
import { type MouseEvent, useMemo, useState } from 'react'

import EmptyPanel from '../../components/EmptyPanel'
import PageHeader from '../../components/PageHeader'
import StationIcon from '../../components/StationIcon'
import RichText from '../../features/api/components/RichText'
import filterOperations from '../../features/api/utils/filterOperations'
import operationsByTag from '../../features/api/utils/operationsByTag'
import { openApiQuery } from '../../store'
import OperationView from './OperationView'
import './api.css'

function jumpTo(tag: string) {
  return (event: MouseEvent) => {
    event.preventDefault()
    document
      .getElementById(`api-${tag}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

/**
 * The gateway's OpenAPI document, by tag, with every schema resolved.
 */
export default function ApiPage() {
  const {
    data: document,
    error,
    isFetching: loading,
    refetch,
  } = useQuery(openApiQuery)
  const slow = useDelayedFlag(loading && !document)
  const [query, setQuery] = useState('')
  const allGroups = useMemo(
    () => (document ? operationsByTag(document) : []),
    [document]
  )
  const groups = useMemo(
    () => filterOperations(allGroups, query),
    [allGroups, query]
  )

  if (!document && error) {
    return (
      <div className="page">
        <PageHeader
          title="API"
          description="The gateway's HTTP and WebSocket API, from its OpenAPI description."
        />
        <EmptyPanel
          icon="code"
          title="The API description isn't available from this gateway"
          actions={
            <Button
              size="sm"
              icon="refresh"
              disabled={loading}
              onClick={() => refetch()}
            >
              Try again
            </Button>
          }
        >
          This page reads <code>/openapi.json</code>, and this gateway didn't
          serve it ({error.message}). The simulator doesn't provide{' '}
          <code>/openapi.json</code>; firmware builds do.
        </EmptyPanel>
      </div>
    )
  }
  if (!document) {
    return slow ? (
      <EmptyPanel icon="code" title="Loading the API description" />
    ) : null
  }

  const { info } = document
  return (
    <div className="page api-page">
      <header className="api-intro">
        <PageHeader
          title="API"
          description="The gateway's HTTP and WebSocket API, from its OpenAPI description."
        />
        <h2>
          {info.title} <span className="api-version">{info.version}</span>
        </h2>
        {info.summary && <p className="api-summary">{info.summary}</p>}
        {info.description && (
          <p className="muted">
            <RichText text={info.description} />
          </p>
        )}
        <p className="api-machine">
          <StationIcon name="code" size={14} />
          Machine-readable: <a href="/openapi.json">/openapi.json</a>
        </p>
      </header>
      <div className="api-layout">
        <nav className="api-index" aria-label="API sections">
          <div className="search-field">
            <StationIcon name="search" size={14} />
            <Input
              type="search"
              placeholder="Filter operations"
              aria-label="Filter operations"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <ul>
            {groups.map((group) => (
              <li key={group.name}>
                <a href={`#api-${group.name}`} onClick={jumpTo(group.name)}>
                  {group.name}
                  <span className="api-count">{group.operations.length}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="api-groups">
          {groups.length === 0 && (
            <EmptyPanel icon="search" title="No operations match" />
          )}
          {groups.map((group) => (
            <div
              key={group.name}
              id={`api-${group.name}`}
              className="api-group"
            >
              <Section title={group.name} description={group.description}>
                <div className="api-operations">
                  {group.operations.map((operation) => (
                    <OperationView
                      key={operation.id}
                      document={document}
                      operation={operation}
                    />
                  ))}
                </div>
              </Section>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
