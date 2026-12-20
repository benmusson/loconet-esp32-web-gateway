import {
  Alert,
  Button,
  Section,
  useDelayedFlag,
  useResource,
} from '@esp32-web/ui'
import { useMemo } from 'react'

import RichText from '../../components/RichText'
import { openApiResource } from '../../store'
import operationsByTag from '../../utils/operationsByTag'
import OperationView from './OperationView'
import './api.css'

/**
 * The gateway's OpenAPI document, by tag, with every schema resolved.
 */
export default function ApiPage() {
  const { data: document, error, loading } = useResource(openApiResource)
  const slow = useDelayedFlag(loading && !document)
  const groups = useMemo(
    () => (document ? operationsByTag(document) : []),
    [document]
  )

  if (!document && error) {
    return (
      <Alert
        tone="danger"
        title="The API description could not be loaded"
        actions={
          <Button
            size="sm"
            disabled={loading}
            onClick={() => openApiResource.reload()}
          >
            Try again
          </Button>
        }
      >
        {error}
      </Alert>
    )
  }
  if (!document) {
    return slow ? <p className="muted">Loading the API description.</p> : null
  }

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
