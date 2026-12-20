import { readFileSync } from 'node:fs'
import { componentSchemas } from '@esp32-web/api-tools'
import { Ajv } from 'ajv'

import { api } from '../src'

const fixturesPath = process.argv[2]
if (!fixturesPath) {
  console.error('Usage: npm run check-contract -- <fixtures.json>')
  process.exit(1)
}

const ajv = new Ajv({ allErrors: true, strict: false })
ajv.addSchema({ $id: 'api', components: { schemas: componentSchemas(api) } })

const fixtures: Record<string, unknown[]> = JSON.parse(
  readFileSync(fixturesPath, 'utf8')
)
let failures = 0
let checked = 0
for (const [name, examples] of Object.entries(fixtures)) {
  const validate = ajv.getSchema(`api#/components/schemas/${name}`)
  if (!validate) {
    console.error(`${name}: no component schema with this name`)
    failures++
    continue
  }
  for (const example of examples) {
    checked++
    if (validate(example)) continue
    failures++
    console.error(`${name}: ${ajv.errorsText(validate.errors)}`)
    console.error(JSON.stringify(example))
  }
}
console.log(
  `${checked - failures} of ${checked} fixtures match the API schemas`
)
process.exit(failures === 0 ? 0 : 1)
