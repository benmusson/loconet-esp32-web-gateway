/* SPDX-License-Identifier: GPL-3.0-or-later */
import { createStore } from '@loconet-web-gateway/ui'

export const monitorQueryStore = createStore(
  (_query: string, next: string) => next,
  ''
)
