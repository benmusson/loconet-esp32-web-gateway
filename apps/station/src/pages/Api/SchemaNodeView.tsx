/* SPDX-License-Identifier: GPL-3.0-or-later */
import RichText from '../../features/api/components/RichText'
import type { SchemaNode } from '../../features/api/utils/describeSchema'

function Notes({ node }: { node: SchemaNode }) {
  const notes = [...node.constraints, ...(node.nullable ? ['or null'] : [])]
  return (
    <>
      {notes.length > 0 && <span className="muted"> {notes.join(', ')}</span>}
      {node.description && (
        <span className="api-description">
          {' '}
          <RichText text={node.description} />
        </span>
      )}
    </>
  )
}

/**
 * A described schema as nested lists. Named schemas collapse so large ones stay readable.
 */
export default function SchemaNodeView({ node }: { node: SchemaNode }) {
  switch (node.kind) {
    case 'ref':
      return (
        <details className="api-ref">
          <summary className="api-ref-summary">
            <span className="api-type">{node.name}</span>
            <Notes node={node} />
          </summary>
          {node.target ? (
            <SchemaNodeView node={node.target} />
          ) : (
            <span className="muted">see above</span>
          )}
        </details>
      )
    case 'object':
      return (
        <span>
          <span className="api-type">object</span>
          <Notes node={node} />
          <ul className="api-properties">
            {node.properties.map((property) => (
              <li key={property.name}>
                <code>{property.name}</code>
                {!property.required && <span className="muted"> optional</span>}{' '}
                <SchemaNodeView node={property.schema} />
              </li>
            ))}
            {node.keys && (
              <li>
                <code>
                  {node.keys.pattern
                    ? `key matching ${node.keys.pattern}`
                    : 'any key'}
                </code>{' '}
                <SchemaNodeView node={node.keys.value} />
              </li>
            )}
          </ul>
        </span>
      )
    case 'array':
      return (
        <span>
          <span className="api-type">array</span>
          <Notes node={node} />
          {node.items && (
            <ul className="api-properties">
              <li>
                <span className="muted">items</span>{' '}
                <SchemaNodeView node={node.items} />
              </li>
            </ul>
          )}
        </span>
      )
    case 'union':
      return (
        <span>
          <span className="api-type">one of</span>
          <Notes node={node} />
          <ul className="api-properties">
            {node.options.map((option) => (
              <li key={JSON.stringify(option)}>
                <SchemaNodeView node={option} />
              </li>
            ))}
          </ul>
        </span>
      )
    case 'enum':
      return (
        <span>
          {node.values.map((value) => (
            <code key={JSON.stringify(value)} className="api-enum">
              {JSON.stringify(value)}
            </code>
          ))}
          <Notes node={node} />
        </span>
      )
    case 'scalar':
      return (
        <span>
          <span className="api-type">{node.type}</span>
          <Notes node={node} />
        </span>
      )
  }
}
