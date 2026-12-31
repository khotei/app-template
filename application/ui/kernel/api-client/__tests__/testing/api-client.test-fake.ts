import { Array as Arr, Effect, Layer, Record } from 'effect'
import { FetchHttpClient } from 'effect/http'
import { HttpApiClientError } from 'effect/http-api'
import { Spy } from 'effect/testing'

import { RequestInvalidError } from '@app-template/api/rest'

import { ApiClient } from '#api-client/api.client'

/** A fixture: the address of the stand-in api, which a host's settings name. */
export const apiUrl = 'http://api.test'

/** A fixture: the failure of a query or a Command no answer came back to. */
export const unreachedError = new HttpApiClientError.HttpApiClientError({ kind: 'TransportError' })

/** A fixture: the api's refusal of the call itself as invalid. */
export const invalidError = new RequestInvalidError({ issues: [] })

/** What the api answers one call, its `request` at hand for a case that reads what was sent. */
export type ApiAnswer = (request: Request) => Promise<Response>

/** A stub of one answer: `body` as JSON under `status`. */
export const answerJson =
  (body: unknown, status = 200): ApiAnswer =>
  async () =>
    Response.json(body, { status })

/** A recorder of the one call `answer` answers: `sent` is its body. */
export const recordBody = (answer: ApiAnswer) => {
  const { promise, resolve } = Promise.withResolvers<unknown>()

  return {
    answer: async (request: Request) => {
      resolve(await request.json())
      return answer(request)
    },
    sent: Effect.promise(() => promise),
  }
}

/** A stub of a 503, which the contract of no call declares. */
export const answerDown: ApiAnswer = async () => new Response('down', { status: 503 })

/** A stub of an api that is not reached. */
export const unreached: ApiAnswer = () => Promise.reject(new TypeError('Failed to fetch'))

/** A stub of an api that has not answered yet. */
export const unanswered: ApiAnswer = () => Promise.withResolvers<Response>().promise

/** The answer to a call no case scripts: a rejected `fetch` would read as an api not reached. */
const answerUnscripted = async (call: string): Promise<Response> =>
  Object.defineProperty(new Response(), 'status', {
    get: () =>
      Effect.runSync(Effect.die(new Error(`${call}: one call more than the case scripts`))),
  })

/**
 * A scripted sequence standing in for the api at the browser's `fetch`: a call, `GET /chats`, takes
 * the next of its answers, and one with none left is a defect of the client that names the call.
 */
export const scriptApi = (answers: Readonly<Record<string, ReadonlyArray<ApiAnswer>>>) => {
  const rest = Record.map(answers, (given) => [...given])
  const send = Spy.make(
    (call: string, request: Request) => rest[call]?.shift()?.(request) ?? answerUnscripted(call),
  )

  const fetch = Layer.succeed(
    FetchHttpClient.Fetch,
    // Bun types `fetch` with a `preconnect`, which no client calls.
    Object.assign(
      (input: RequestInfo | URL, init?: RequestInit) => {
        const request = new Request(input, init)
        return send(`${request.method} ${new URL(request.url).pathname}`, request)
      },
      { preconnect: () => {} },
    ),
  )

  return {
    /** The calls so far, in order. */
    calls: Effect.sync(() => Arr.map(Spy.args(send), ([call]) => call)),
    fetch,
    /** The interfaces' client over it. */
    layer: ApiClient.layer({ baseUrl: apiUrl }).pipe(
      Layer.provide(FetchHttpClient.layer),
      Layer.provide(fetch),
    ),
  }
}
