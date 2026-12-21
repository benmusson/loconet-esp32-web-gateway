/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ApiClient, ApiDefinition, ClientSend, Operation } from '../types'
import pathParameters from '../utils/pathParameters'

function fillPath(path: string, values: unknown[]): string {
  let index = 0
  return path.replace(/\{[^}]+\}/g, () =>
    encodeURIComponent(String(values[index++]))
  )
}

function operationFunction(operation: Operation, send: ClientSend) {
  const count = pathParameters(operation.path).length
  return (...args: unknown[]) =>
    send(
      operation.method,
      fillPath(operation.path, args.slice(0, count)),
      args[count]
    )
}

/**
 * A client with one function per operation, typed from the route table: its path parameters in path order, then
 * its body, resolving to the body of a success response.
 * @param operations The method and path of each operation, as toTsOperations generates them.
 * @param send Sends a request, such as a fetch wrapper that throws on error responses.
 * @returns The client.
 */
export default function createClient<Api extends ApiDefinition>(
  operations: Readonly<Record<string, Operation>>,
  send: ClientSend
): ApiClient<Api> {
  return Object.fromEntries(
    Object.entries(operations).map(([operationId, operation]) => [
      operationId,
      operationFunction(operation, send),
    ])
  ) as unknown as ApiClient<Api>
}
