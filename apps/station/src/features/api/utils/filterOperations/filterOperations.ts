/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TagGroup } from '../operationsByTag'

/**
 * The tag groups with only the operations whose method, path or summary contain the filter text,
 * ignoring case, and without groups left empty.
 * @param groups Operations by tag.
 * @param query The filter text; empty keeps everything.
 */
export default function filterOperations(
  groups: readonly TagGroup[],
  query: string
): TagGroup[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return [...groups]
  return groups
    .map((group) => ({
      ...group,
      operations: group.operations.filter((operation) =>
        `${operation.method} ${operation.path} ${operation.summary}`
          .toLowerCase()
          .includes(needle)
      ),
    }))
    .filter((group) => group.operations.length > 0)
}
