import { Alert, Button, Section, useAsyncAction } from '@esp32-web/ui'
import { useEffect, useMemo, useState } from 'react'

import { gateway } from '../../api'
import RichText from '../../components/RichText'
import type { OpenApiDocument } from '../../types/openApi'
import operationsByTag from '../../utils/operationsByTag'
import OperationView from './OperationView'
import './api.css'

/**
 * The gateway's OpenAPI document, by tag, with every schema resolved.
 */
export default function ApiPage() {
  const [document, setDocument] = useState<OpenApiDocument | null>(null)
  const { busy, error, run } = useAsyncAction()
  const groups = useMemo(
    () => (document ? operationsByTag(document) : []),
    [document]
  )

  useEffect(() => {
    run(async () => setDocument(await gateway.getOpenApi()))
  }, [run])

  if (error) {
    return (
      <Alert
        tone="danger"
        title="The API description could not be loaded"
        actions={
          <Button
            size="sm"
            disabled={busy}
            onClick={() =>
              run(async () => setDocument(await gateway.getOpenApi()))
            }
          >
            Try again
          </Button>
        }
      >
        {error}
      </Alert>
    )
  }
  if (!document) return <p className="muted">Loading the API description.</p>

  const { info } = document
  return (
    <div className="page">
      <header className="api-intro">
        <h1>
          {info.title} <span className="muted">{info.version}</span>
        </h1>
        {info.summary && <p className="api-summary">{info.summary}</p>}
        {info.description && (
          <p>
            <RichText text={info.description} />
          </p>
        )}
        <p className="muted">
          Machine-readable: <a href="/openapi.json">/openapi.json</a>
        </p>
      </header>
      {groups.map((group) => (
        <Section
          key={group.name}
          title={group.name}
          description={group.description}
        >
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
      ))}
    </div>
  )
}
