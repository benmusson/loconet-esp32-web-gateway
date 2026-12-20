import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { toTsOperations } from '@esp32-web/api-tools'

import { api } from '../src'
import { operationsCommand } from './operationsCommand'

const path = fileURLToPath(new URL('../src/operations.ts', import.meta.url))
writeFileSync(path, toTsOperations(api, operationsCommand))
