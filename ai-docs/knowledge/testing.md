# Testing

Which test to write for a change, where to put it, and what to replace in it. The commands are in
[tooling.md › Tests](tooling.md#tests).

One idea explains the rest: prove each thing once, at the cheapest place that can show it. A test in
memory takes milliseconds and points at one function. A test over a database is slower, but it alone
knows what Postgres does.

## Seams: what each kind of test proves

Take one rule of the chat: while the assistant works on a reply, a new question in that chat is
refused. The record of that work is called a Run. Each layer adds something, and gets a test of only
that:

| Question | Tested in | Kind |
|---|---|---|
| Does the rule refuse an active Run? | `ChatPolicy`, in `domain/` | unit |
| Does the ask then store and send nothing? | `AskMessageUseCase` | unit |
| Does the browser get a 409? | the chat handler of `apps/server` | unit |
| What if two asks arrive at once? | `RunRepository`, on Postgres | integration |
| Do the api, a queue and a worker work together? | `e2e/system` | system |

The fourth row surprises people. Two asks can both read "no active Run" and both write one. Only a
unique index stops the second, so only a real Postgres can show it. The same is true of a write that
must be undone when a later one fails. A stand-in would answer what you told it to.

A test in the browser over the running app does not exist yet. What no test covers is tried by hand:
[regression.md](../regression.md).

## Where a test goes

A test sits beside the code, at the same path. The test of `use-cases/ask-message.use-case.ts` is
`__tests__/use-cases/ask-message.use-case.test.ts`, in the same module.

- `__tests__/` holds unit tests, named `.test.ts`. They run in memory, without Docker.
- `__e2e__/` holds integration tests, named `.e2e.ts`. Each test gets a database, a queue or a
  bucket of its own, so tests never see each other's data.
- [`e2e/system/`](../../e2e/system/) holds the system tests, which run the api and the workers
  together. The language model is scripted there too.
- `__tests__/testing/` holds what several tests share: sample data and stand-ins.

## A worked example

This is the second row of the table, simplified, its title too, from
[`ask-message.use-case.test.ts`](../../application/core/modules/core/chat/__tests__/use-cases/ask-message.use-case.test.ts):

```ts
it.effect('an ask in a chat whose Run is in work is refused, storing nothing', () => {
  const messages = recordMessageWrites()
  return Effect.gen(function* () {
    const asks = yield* AskMessageUseCase

    const refused = yield* asks
      .ask({ id: chat.id, userId: owner }, 'And in Porto?')
      .pipe(Effect.flip)

    assertSchemaEquals(RunActiveError, refused, new RunActiveError({ id: startedRun.id }))
    assert.deepStrictEqual(yield* messages.inserts, [])
  }).pipe(
    Effect.provide(
      layerChatTest({ chats: stubChatRead(withNewest(startedRun)), messages: messages.mock }),
    ),
  )
})
```

Read it in three parts, split by blank lines: what is set up, the one call under test, the checks.

- `it.effect` runs a test that is an Effect. `Effect.flip` turns the expected failure into a value.
- `layerChatTest` builds the real services of the chat module. Only what reaches outside is
  replaced: the repositories, the queue, the language model, other modules.
- `chat`, `owner` and `startedRun` are sample data with one valid default each. For another case,
  copy the default and change one field: `new Chat({ ...chat, title })`.

## What to stand in with

Replace only what reaches outside the module. Take the first that fits:

1. The code calls a library's client itself: use the test client that library offers.
2. The test only needs an answer: return a fixed one, as `stubChatRead` does.
3. The test checks what was stored or sent: use a recorder, as `recordMessageWrites` is.
4. The answer must change during the test: read it from a `Ref` that the test sets.
5. The answer depends on a query: write an integration test instead.

Never write a stand-in that filters or stores rows. It would be a second database that slowly stops
behaving like Postgres. A method you did not give fails the test with `UnimplementedError`. That is
useful, as it shows a call the code should not make.

Look in the module's `__tests__/testing/` and in [`packages/testing/`](../../packages/testing/)
before you write one.

## Traps

- Time stands still in `it.effect`. Code that sleeps waits for ever, until the test moves the clock
  with `TestClock.adjust`.
- Compare errors with `assertSchemaEquals`. `deepStrictEqual` passes two errors with different
  fields, and `Equal.equals` fails at random on equal ones under Bun.
- The tests of one file run at the same time. Do not share state between them.
- To interrupt code at a chosen point, use `holdCall` and `interruptWhileHeld` of `packages/testing`.
- A test that fails now and then has found a race. Look for it; do not repeat the test until it
  passes.
- See a test fail once. For a bug, write the failing test first, then the fix.

Leave out a test of what a library or the compiler already guarantees, and of a constant. It breaks
when the code moves and stays green when the behaviour is wrong.
