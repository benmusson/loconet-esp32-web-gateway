/* SPDX-License-Identifier: GPL-3.0-or-later */
import RichText from '../../features/api/components/RichText'
import type { Operation } from '../../features/api/utils/operationsByTag'
import type { OpenApiDocument } from '../../types/openApi'
import BodyView from './BodyView'
import SchemaView from './SchemaView'

export interface OperationViewProps {
  document: OpenApiDocument
  operation: Operation
}

/**
 * One operation: method, path and summary, expanding to its description, parameters, request
 * body and responses.
 */
export default function OperationView({
  document,
  operation,
}: OperationViewProps) {
  return (
    <details className="api-operation" data-method={operation.method}>
      <summary>
        <span className="api-method">{operation.method.toUpperCase()}</span>
        <code className="api-path">{operation.path}</code>
        <span className="api-operation-summary">{operation.summary}</span>
      </summary>
      <div className="api-operation-body">
        {operation.description && (
          <p>
            <RichText text={operation.description} />
          </p>
        )}
        {operation.parameters.length > 0 && (
          <div>
            <h4>Parameters</h4>
            <ul className="api-properties">
              {operation.parameters.map((parameter) => (
                <li key={`${parameter.in}-${parameter.name}`}>
                  <code>{parameter.name}</code>{' '}
                  <span className="muted">in {parameter.in}</span>{' '}
                  {parameter.schema && (
                    <SchemaView document={document} schema={parameter.schema} />
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
        {operation.requestBody && (
          <div>
            <h4>Request body</h4>
            <BodyView document={document} body={operation.requestBody} />
          </div>
        )}
        <div>
          <h4>Responses</h4>
          <ul className="api-responses">
            {operation.responses.map((response) => (
              <li key={response.status}>
                <div>
                  <span className="api-status" data-class={response.status[0]}>
                    {response.status}
                  </span>{' '}
                  {response.description}
                </div>
                {response.body && (
                  <BodyView document={document} body={response.body} />
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </details>
  )
}
