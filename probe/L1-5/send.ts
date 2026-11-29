// An OTLP-sending process built the way apps/api/layer.ts:65-67 builds its telemetry:
// Otlp.layerFromConfig + protobuf + FetchHttpClient, read from the OTEL_* environment.
// It opens a span with a child, logs inside both, and prints the trace id.
import { BunRuntime } from '@effect/platform-bun'
import * as Effect from 'effect/Effect'
import { FetchHttpClient } from 'effect/http'
import * as Layer from 'effect/Layer'
import { Otlp, OtlpSerialization } from 'effect/observability'

const token = process.argv[2] ?? `probe-${Date.now()}`

const Telemetry = Otlp.layerFromConfig({ resource: { serviceName: 'probe-sender' } }).pipe(
  Layer.provide([OtlpSerialization.layerProtobuf, FetchHttpClient.layer]),
)

const request = Effect.gen(function* () {
  const root = yield* Effect.currentSpan
  yield* Effect.logInfo(`probe request ${token}`)
  yield* Effect.sleep('20 millis').pipe(
    Effect.andThen(Effect.logInfo(`probe child work ${token}`)),
    Effect.withSpan('probe.child'),
  )
  const t = root.traceId
  console.log(
    JSON.stringify({ token, traceId: t, xrayTraceId: `1-${t.slice(0, 8)}-${t.slice(8)}` }),
  )
}).pipe(Effect.withSpan('probe.request', { attributes: { 'probe.token': token } }))

BunRuntime.runMain(
  request.pipe(
    Effect.andThen(Effect.sleep('6 seconds')), // the tracer exports every 5 s (OtlpTracer.ts:85)
    Effect.provide(Telemetry),
  ),
)
