// Proves a deploy's state by real requests to floci: SQS attributes, a send and a receive on each
// queue, an S3 put and get, and a SQL query on the instance's `app` database.
// Usage: bun check.ts <deploy log>   (reads the stack outputs alchemy printed at the end)
import { readFileSync } from 'node:fs'

import pg from 'pg'

const log = readFileSync(process.argv[2]!, 'utf8')
const pick = (key: string) =>
  [...log.matchAll(new RegExp(`${key}: '([^']+)'`, 'g'))].map((m) => m[1]!)
const queueUrls = ['UserMessageCreated', 'ChatInitialized', 'MessageRetried'].flatMap(pick)
const [bucket] = pick('bucketName')
const [host] = pick('endpointAddress')
const floci = 'http://localhost:4566'
const auth = (service: string) =>
  `AWS4-HMAC-SHA256 Credential=test/20261129/us-east-1/${service}/aws4_request, SignedHeaders=host, Signature=x`

const sqs = async (action: string, body: object) => {
  const response = await fetch(floci, {
    method: 'POST',
    headers: {
      'X-Amz-Target': `AmazonSQS.${action}`,
      'Content-Type': 'application/x-amz-json-1.0',
      Authorization: auth('sqs'),
    },
    body: JSON.stringify(body),
  })
  if (!response.ok) throw new Error(`${action} ${response.status}: ${await response.text()}`)
  return (await response.json()) as Record<string, any>
}

for (const QueueUrl of queueUrls) {
  const { Attributes } = await sqs('GetQueueAttributes', {
    QueueUrl,
    AttributeNames: ['ReceiveMessageWaitTimeSeconds', 'VisibilityTimeout', 'RedrivePolicy'],
  })
  const body = `probe-${Date.now()}`
  await sqs('SendMessage', { QueueUrl, MessageBody: body })
  const { Messages } = await sqs('ReceiveMessage', { QueueUrl, WaitTimeSeconds: 1 })
  await sqs('DeleteMessage', { QueueUrl, ReceiptHandle: Messages[0].ReceiptHandle })
  const redrive = JSON.parse(Attributes.RedrivePolicy)
  console.log(
    `sqs ${QueueUrl.split('/').pop()!.split('-').slice(1, 2)} wait=${Attributes.ReceiveMessageWaitTimeSeconds} visibility=${Attributes.VisibilityTimeout} maxReceive=${redrive.maxReceiveCount} sent+received=${Messages[0].Body === body}`,
  )
}

const key = `probe/${Date.now()}.txt`
const put = await fetch(`${floci}/${bucket}/${key}`, {
  method: 'PUT',
  headers: { Authorization: auth('s3') },
  body: key,
})
const got = await (
  await fetch(`${floci}/${bucket}/${key}`, { headers: { Authorization: auth('s3') } })
).text()
console.log(`s3 ${bucket.split('-').slice(0, 2).join('-')} put=${put.status} get=${got === key}`)

const client = new pg.Client({
  host,
  port: 5432,
  database: 'app',
  user: 'app_admin',
  password: 'probe-l16-password',
})
await client.connect()
const { rows } = await client.query(`
  select (select string_agg(table_schema || '.' || table_name, ',' order by table_schema, table_name)
          from information_schema.tables where table_schema not in ('pg_catalog', 'information_schema')) as tables,
         split_part(version(), ' ', 2) as version`)
console.log(`sql postgres ${rows[0].version}: ${rows[0].tables ?? '(no tables)'}`)
await client.end()
