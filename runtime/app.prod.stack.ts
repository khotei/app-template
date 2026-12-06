import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import { Stage } from 'alchemy/Stage'
import { Effect, Layer } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'
import { AlchemyStage, anthropicApiKey, type StageKind } from '@app-template/kernel/config'

import ApiFunction from '#runtime/stack/api.prod'
import type { AppOutputs } from '#runtime/stack/app-outputs'
import { Attachments } from '#runtime/stack/attachments.bucket'
import { ChatQueue } from '#runtime/stack/chat.queue'
import { Database } from '#runtime/stack/database'
import { WebSite } from '#runtime/stack/web.prod'
import WorkerFunction from '#runtime/stack/worker.prod'

/** Where a stage's state lives, by its kind: AWS's store, or this tree's `.alchemy/`. */
const stateByKind = {
  deploy: () => AWS.state(),
  dev: () => Alchemy.localState(),
} as const satisfies Record<StageKind, () => Layer.Any>

/**
 * The stage's state store, by its kind, not by dev mode: the CLI's `destroy` and `drift` run a
 * floci stage in live mode.
 */
const StateByStage = Layer.unwrap(
  Effect.gen(function* () {
    const stage = yield* Stage
    return stateByKind[AlchemyStage.buildKind(stage)]()
  }),
)

/**
 * The apps on AWS, the stack of `prod` and `pr-<n>`, its state in AWS's store, or in floci, a
 * tree's own stage, its state in the tree (`StateByStage`): the worker and the
 * api as Lambdas, each with what it reads, and the web's site, which serves the web and the api on
 * one origin. Each Lambda's environment is bound from here, from the resources it reads: the
 * database's URL and, for the worker, Anthropic's key, the deployer's, both `Redacted`, which
 * Alchemy keeps in SSM; for the api the queue's URL with the send to it alone, and its cookie
 * `Secure`, as a deploy serves it over HTTPS.
 */
export default Alchemy.Stack(
  ResourceName.project,
  { providers: AWS.providers(), state: StateByStage },
  Effect.gen(function* () {
    const attachments = yield* Attachments
    const database = yield* Database
    const chatQueue = yield* ChatQueue
    const worker = yield* WorkerFunction
    yield* worker.bind`AppEnv`({
      env: {
        DATABASE_URL: database.url,
        ANTHROPIC_API_KEY: yield* anthropicApiKey,
        ...Database.lambdaCaEnv,
      },
    })
    const api = yield* ApiFunction
    yield* api.bind`AppEnv`({
      env: {
        DATABASE_URL: database.url,
        CHAT_EVENTS_QUEUE_URL: chatQueue.queueUrl,
        SECURE_COOKIE: 'true',
        ...Database.lambdaCaEnv,
      },
      policyStatements: [
        { Effect: 'Allow', Action: ['sqs:SendMessage'], Resource: [chatQueue.queueArn] },
      ],
    })
    // Set: the api's props ask for a Function URL.
    const apiUrl = api.functionUrl.as<string>()
    const site = yield* WebSite({ apiUrl })

    return {
      // The CloudFront domain over HTTPS.
      webUrl: site.url,
      apiUrl,
      worker: worker.functionName,
      queueUrl: chatQueue.queueUrl,
      bucketName: attachments.bucketName,
      databaseEndpoint: database.cluster.endpoint,
    } satisfies AppOutputs
  }),
)
