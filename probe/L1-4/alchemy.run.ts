// L1 question 4: the real apps/api and apps/worker, each the `main` of an AWS.ECS.Service with no
// inline impl, so Alchemy bundles the app's own main.ts as is with rolldown (the ECS image path,
// repos/alchemy/packages/docker/src/ImageSource.ts:489-519) into an oven/bun:1 image floci runs.
import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import * as Effect from 'effect/Effect'

const STAGE = 'probel14'
const BUN_IMAGE =
  'oven/bun:1@sha256:3aa040e5445efa09d75bb428a64ba50db13e2b3ac9b6b0c7f145615f62b2ee18'
const API_PORT = 3020
const WORKER_PORT = 3022
const PG = 'postgres://postgres:probe@host.docker.internal:15454/app'

const app = (path: string) => new URL(`../../apps/${path}`, import.meta.url).href

// floci runs the task containers on this machine, in bridge mode (L1 question 3).
const task = {
  image: BUN_IMAGE,
  cpu: 256,
  memory: 512,
  desiredCount: 1,
  runtimePlatform: {
    cpuArchitecture: process.arch === 'arm64' ? ('ARM64' as const) : ('X86_64' as const),
    operatingSystemFamily: 'LINUX' as const,
  },
  networkMode: 'bridge' as const,
  requiresCompatibilities: ['EC2' as const],
  launchType: 'EC2' as const,
}

// What the apps read through kernel Config today (kernel/config/config.ts).
const common = {
  // 'production' makes the identity cookie Secure (apps/api/identity/identity.handler.ts:26),
  // which curl drops over the ALB's http.
  NODE_ENV: 'development',
  LOG_LEVEL: 'Info',
  DATABASE_URL: PG,
  AWS_REGION: 'us-east-1',
  AWS_ENDPOINT_URL: 'http://host.docker.internal:4566',
  AWS_ACCESS_KEY_ID: 'test',
  AWS_SECRET_ACCESS_KEY: 'test',
  STAGE,
}

export default Alchemy.Stack(
  'ProbeL14',
  { providers: AWS.providers(), state: Alchemy.localState() },
  Effect.gen(function* () {
    const cluster = yield* AWS.ECS.Cluster('ProbeCluster', {})
    const queues = yield* Effect.forEach(
      ['user-message-created', 'chat-initialized', 'message-retried'],
      (name) =>
        AWS.SQS.Queue(name, {
          queueName: `app-template-${STAGE}-${name}`,
          receiveMessageWaitTime: '20 seconds',
        }),
    )
    const api = yield* AWS.ECS.Service('Api', {
      ...task,
      cluster,
      main: app('api/main.ts'),
      port: API_PORT,
      loadBalancer: true,
      healthCheckPath: '/health',
      env: { ...common, API_PORT: String(API_PORT) },
    })
    const worker = yield* AWS.ECS.Service('Worker', {
      ...task,
      cluster,
      main: app('worker/main.ts'),
      port: WORKER_PORT,
      env: {
        ...common,
        WORKER_PORT: String(WORKER_PORT),
        // A dummy key: the owner's key stays out of the task definition, where `env` lands as
        // plain text (repos/alchemy/packages/aws/src/ECS/Task.ts:1005-1008).
        ANTHROPIC_API_KEY: 'probe-dummy-key',
        LLM_REPLY_MODEL: 'claude-sonnet-5-5',
        LLM_TITLE_MODEL: 'claude-haiku-5-5',
        LLM_CHAT_CONTEXT_TOKENS_LIMIT: '1000000',
      },
    })
    return {
      url: api.url,
      apiServiceName: api.serviceName,
      workerServiceName: worker.serviceName,
      queueUrls: queues.map((queue) => queue.queueUrl),
    }
  }),
)
