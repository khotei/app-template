# Observability

How to follow one message through the api and the worker, when a reply is slow, wrong or missing.
There are three places to look: the log, the database and the queues.

```text
browser ──POST /chats/<id>/messages──▶ apps/server ──▶ row in `runs`: queued
                                            │ sends an event with the ids
                                            ▼
                             SQS user-message-created ──three failures──▶ its -dlq- queue
                                            │ delivers it
                                            ▼
                                       apps/workers ──▶ the same row: started, then
                                                        completed, failed or cancelled
```

A Run is the record of the work of answering one message. Its id is the thread to pull: the api
returns it with the message, the row has it, and the worker's log lines carry it as `runId`.

## Where to look

### The log

`make app-start` prints the lines of the api and the worker in one terminal. An app you start by
hand prints in its own. In `stack` mode and on a deploy the Lambdas write to CloudWatch Logs
instead, each in the group `/aws/lambda/<function name>`; in `stack` mode that is the emulator's.

The api writes `Sent HTTP response` for each request, with its path and status. The worker writes no
line for a reply that went well. These are the ones to look for:

| Line | Meaning |
|---|---|
| `message not queued` | SQS refused the event: the Run is `failed`, or a new chat stays untitled |
| `queue message does not decode` | the event is unreadable; the Run stays active until a Cancel |
| `reply failed` | the language model failed, or an earlier worker died |
| `reply skipped` | the Run had ended, or its chat is gone |
| `queue message failed` | the handler crashed; the queue delivers the event again |
| `usage priced by defaults` | harmless: no price is stored yet; `make llm-prices` stores them |

Search for the text, not for the level: under `make app-start` every line is shown as `INFO`. The
ids follow on the lines below it. To see each SQL statement with its values, set `LOG_LEVEL="Debug"`
in `.env` and start again. Those values include what users wrote.

### The database

The row says how the work ended, and `failure` keeps the full reason, which the api never returns.
From the root, with the app started in `dev` or `local`:

```sh
bun --env-file=.alchemy/app.env -e '
  const sql = new Bun.SQL(process.env.DATABASE_URL, { tls: { rejectUnauthorized: false } })
  console.log(await sql`select id, status, failure from runs order by created_at desc limit 5`)
  await sql.close()'
```

### The queues

A Run that stays `queued` has an event that waits or was lost. List the queues, then ask one how
many messages it holds. The emulator accepts the key `test`:

```sh
curl -s --aws-sigv4 aws:amz:us-east-1:sqs --user test:test \
  'http://localhost:4566/?Action=ListQueues&QueueNamePrefix=app-template-user-message-created'
curl -s --aws-sigv4 aws:amz:us-east-1:sqs --user test:test http://localhost:4566/ \
  --data-urlencode Action=GetQueueAttributes --data-urlencode 'QueueUrl=<a QueueUrl from above>' \
  --data-urlencode AttributeName.1=All
```

`ApproximateNumberOfMessages` counts those that wait, and `…NotVisible` those a worker holds. The
list shows every worktree's queues, so pick the one with your stage in its name. For what to do with
a lost event, see [database.md › Stuck Runs](database.md#stuck-runs).

## Traces

The code also records spans, timed steps such as `AskMessageUseCase.ask` and each SQL statement.
Nothing collects them yet, so there is no place to see them. The api's request and the worker's
reply would be two separate traces, as the event carries only ids and no trace header.
