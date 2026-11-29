import '#deployment/platform/platform-runtime-phase'

import { bootstrap } from '@alchemy.run/aws/Bootstrap/Ecs'

// What an ECS task gets from its platform and a host process lacks: a source for the bootstrap's
// credential chain and region. The bound calls sign with the key Alchemy made for the process
// (ALCHEMY_AWS_*), which `processEnv` carries.
process.env.AWS_ACCESS_KEY_ID ??= 'test'
process.env.AWS_SECRET_ACCESS_KEY ??= 'test'
process.env.AWS_REGION ??= process.env.ALCHEMY_AWS_REGION

/** Each app's runtime, by the name `Command.Dev` passes: `bun deployment/platform/main.ts <app>`. */
const runtimes = {
  api: () => import('#deployment/api/api.runtime').then(({ ApiRuntime }) => ApiRuntime),
  worker: () =>
    import('#deployment/worker/worker.runtime').then(({ WorkerRuntime }) => WorkerRuntime),
}

await bootstrap(await runtimes[process.argv[2] as keyof typeof runtimes]())
