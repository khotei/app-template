// Proves one stage's resources by real requests to floci, and tells which Postgres answered.
// First it reads what is already there (a marker object, the marker rows), then it writes:
// an SQS send and receive on each queue, an S3 put and get of the stage's marker, a row with the
// stage's tag in its own database. Every step prints ok or the error, so a run after
// `docker restart alchemy-floci` shows what was lost.
// Usage: bun check.ts <tag> <tree dir>   (reads the stack outputs alchemy wrote to the state)
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { homedir } from 'node:os'

import pg from 'pg'

const [tag, tree] = process.argv.slice(2) as [string, string]
const stateDir = join(tree, '.alchemy/state/ProbeL17')
const [stage] = readdirSync(stateDir)
const readAttr = (id: string) =>
  JSON.parse(readFileSync(join(stateDir, stage!, `${id}.json`), 'utf8')).attr
const queueUrls = ['UserMessageCreated', 'ChatInitialized', 'MessageRetried'].map(
  (id) => readAttr(id).queueUrl as string,
)
const bucket = readAttr('Attachments').bucketName as string
const host = readAttr('Db').endpointAddress as string
const floci = 'http://localhost:4566'
const auth = (service: string) =>
  `AWS4-HMAC-SHA256 Credential=test/20261129/us-east-1/${service}/aws4_request, SignedHeaders=host, Signature=x`
const say = (line: string) => console.log(`${tag} ${line}`)
const step = async (name: string, run: () => Promise<string>) => {
  try {
    say(`${name}: ${await run()}`)
  } catch (error) {
    say(`${name}: FAIL ${String((error as Error).message).split('\n')[0]!.slice(0, 120)}`)
  }
}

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

say(`stage ${stage}; db ${host.split('.')[0]}; bucket ${bucket}`)
for (const QueueUrl of queueUrls) {
  await step(`sqs ${QueueUrl.split('/').pop()}`, async () => {
    const body = `${tag}-${Date.now()}`
    await sqs('SendMessage', { QueueUrl, MessageBody: body })
    const { Messages } = await sqs('ReceiveMessage', { QueueUrl, WaitTimeSeconds: 1 })
    await sqs('DeleteMessage', { QueueUrl, ReceiptHandle: Messages[0].ReceiptHandle })
    return Messages[0].Body === body ? 'sent+received ok' : `got ${Messages[0].Body}`
  })
}

const markerUrl = `${floci}/${bucket}/marker.txt`
await step('s3 marker before', async () => {
  const response = await fetch(markerUrl, { headers: { Authorization: auth('s3') } })
  return response.ok ? `present (${await response.text()})` : `absent (${response.status})`
})
await step('s3 put+get', async () => {
  const put = await fetch(markerUrl, {
    method: 'PUT',
    headers: { Authorization: auth('s3') },
    body: `${tag} ${stage}`,
  })
  if (!put.ok) throw new Error(`PUT ${put.status}: ${(await put.text()).slice(0, 80)}`)
  const got = await (await fetch(markerUrl, { headers: { Authorization: auth('s3') } })).text()
  return got === `${tag} ${stage}` ? 'ok' : `got ${got}`
})

await step('sql', async () => {
  const client = new pg.Client({
    host,
    port: 5432,
    database: 'app',
    user: 'app_admin',
    password: 'probe-l17-password',
    connectionTimeoutMillis: 5000,
    // TLS with the endpoint's name: floci picks the instance by it once several share 5432,
    // verified against the CA floci mints (alchemy: aws/src/Local/Floci.ts, FLOCI_CA_PATH).
    ssl: { ca: readFileSync(join(homedir(), '.floci/ca.pem'), 'utf8'), servername: host },
  })
  await client.connect()
  try {
    const exists = await client.query(`select to_regclass('probe_owner') is not null as ok`)
    const before = exists.rows[0].ok
      ? (await client.query(`select string_agg(tag, ',') as tags from probe_owner`)).rows[0].tags
      : '(no table)'
    await client.query('create table if not exists probe_owner (tag text not null)')
    await client.query('insert into probe_owner (tag) values ($1)', [tag])
    const { rows } = await client.query(`
      select inet_server_addr() as server, (select system_identifier from pg_control_system()) as sysid,
             (select string_agg(tag, ',') from probe_owner) as tags,
             (select count(*) from information_schema.tables where table_schema = 'public') as tables`)
    const r = rows[0]
    return `server ${r.server} sysid ${r.sysid} tables ${r.tables}; rows before ${before}, after ${r.tags}`
  } finally {
    await client.end()
  }
})
