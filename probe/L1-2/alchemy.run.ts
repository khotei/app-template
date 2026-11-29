import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import * as Command from 'alchemy/Command'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import ApiLive, { Api } from './src/api.ts'
import { Db } from './src/db.ts'
import { HostProcessProvider } from './src/host.ts'

const API_PORT = Number(process.env.API_PORT ?? 3020)

export default Alchemy.Stack(
  'ProbeL12',
  {
    providers: Layer.mergeAll(AWS.providers(), HostProcessProvider()),
    state: Alchemy.localState(),
  },
  Effect.gen(function* () {
    const db = yield* Db
    const api = yield* Api
    const apiDev = yield* Command.Dev('ApiDev', {
      command: 'bun dev.ts',
      env: api.processEnv,
      port: API_PORT,
    })
    return {
      url: apiDev.url,
      endpointAddress: db.endpointAddress,
      endpointPort: db.endpointPort,
      engineVersion: db.engineVersion,
      secretArn: db.masterUserSecretArn,
    }
  }).pipe(Effect.provide(ApiLive)),
)
