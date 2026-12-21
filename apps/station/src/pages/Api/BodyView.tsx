/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Body } from '../../features/api/utils/operationsByTag'
import type { OpenApiDocument } from '../../types/openApi'
import SchemaView from './SchemaView'

export interface BodyViewProps {
  document: OpenApiDocument
  body: Body
}

/**
 * A request or response body: its content type and schema.
 */
export default function BodyView({ document, body }: BodyViewProps) {
  return (
    <div className="api-body">
      <span className="muted">{body.contentType}</span>{' '}
      {body.schema && <SchemaView document={document} schema={body.schema} />}
    </div>
  )
}
