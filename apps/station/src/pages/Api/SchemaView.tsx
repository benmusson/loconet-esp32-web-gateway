/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useMemo } from 'react'

import type { OpenApiDocument, SchemaObject } from '../../types/openApi'
import describeSchema from '../../utils/describeSchema'
import SchemaNodeView from './SchemaNodeView'

export interface SchemaViewProps {
  document: OpenApiDocument
  schema: SchemaObject
}

/**
 * A schema with its `$ref`s resolved.
 */
export default function SchemaView({ document, schema }: SchemaViewProps) {
  const node = useMemo(
    () => describeSchema(document, schema),
    [document, schema]
  )
  return <SchemaNodeView node={node} />
}
