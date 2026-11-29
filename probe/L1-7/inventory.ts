// What floci holds for the ProbeL17 stack, read on its own APIs, beside the RDS containers it
// runs: the before and after of `docker restart alchemy-floci`.
// Usage: bun inventory.ts
import { execFileSync } from 'node:child_process'

const floci = 'http://localhost:4566'
const auth = (service: string) =>
  `AWS4-HMAC-SHA256 Credential=test/20261129/us-east-1/${service}/aws4_request, SignedHeaders=host, Signature=x`
const mine = (name: string) => /probel17/i.test(name)

const queues = (await (
  await fetch(floci, {
    method: 'POST',
    headers: {
      'X-Amz-Target': 'AmazonSQS.ListQueues',
      'Content-Type': 'application/x-amz-json-1.0',
      Authorization: auth('sqs'),
    },
    body: '{}',
  })
).json()) as { QueueUrls?: string[] }
const buckets = await (await fetch(`${floci}/`, { headers: { Authorization: auth('s3') } })).text()
const instances = await (
  await fetch(floci, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: auth('rds') },
    body: 'Action=DescribeDBInstances&Version=2014-10-31',
  })
).text()
const containers = execFileSync('docker', [
  'ps',
  '-a',
  '--filter',
  'name=floci-aws-rds',
  '--format',
  '{{.Names}} {{.Status}}',
]).toString()

const count = (items: string[]) => `${items.length} ${items.map((i) => i.split('-').at(-2)).join(',')}`
console.log(`queues    ${count((queues.QueueUrls ?? []).filter(mine))}`)
console.log(`buckets   ${count([...buckets.matchAll(/<Name>([^<]+)<\/Name>/g)].map((m) => m[1]!).filter(mine))}`)
console.log(
  `rds       ${[...instances.matchAll(/<DBInstanceIdentifier>([^<]+)</g)].map((m) => m[1]!).filter(mine).join(' ') || '0'}`,
)
console.log(`rds containers: ${containers.trim().split('\n').filter(Boolean).join('; ') || 'none'}`)
