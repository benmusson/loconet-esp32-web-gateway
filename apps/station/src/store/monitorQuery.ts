/* SPDX-License-Identifier: GPL-3.0-or-later */
import { createStore } from '@esp32-web/ui'

export const monitorQueryStore = createStore(
  (_query: string, next: string) => next,
  ''
)
