import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import { Effect } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'

import ApiFunction from '#runtime/stack/api.prod'
import type { AppOutputs } from '#runtime/stack/app-outputs'
import { Attachments } from '#runtime/stack/attachments.bucket'
import { ChatQueue } from '#runtime/stack/chat.queue'
import { Database } from '#runtime/stack/database'
import { WebSite } from '#runtime/stack/web.prod'
import { Worker } from '#runtime/stack/worker.prod'

/**
 * The apps on AWS, the stack of `prod` and `pr-<n>`, its state in AWS's store: the worker and the
 * api as Lambdas, each with what it reads, and the web's site, which serves the web and the api on
 * one origin. The api's environment is bound from here, from the resources it reads: the
 * database's URL, `Redacted`, which Alchemy keeps in SSM, the queue's URL with the send to it
 * alone, and its cookie `Secure`, as a deploy serves it over HTTPS.
 */
export default Alchemy.Stack(
  ResourceName.project,
  { providers: AWS.providers(), state: AWS.state() },
  Effect.gen(function* () {
    const attachments = yield* Attachments
    const database = yield* Database
    const chatQueue = yield* ChatQueue
    const worker = yield* Worker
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
      worker: worker.lambda.functionName,
      queueUrl: worker.queue.queueUrl,
      bucketName: attachments.bucketName,
      databaseEndpoint: database.cluster.endpoint,
    } satisfies AppOutputs
  }),
)
