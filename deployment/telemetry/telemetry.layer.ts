import * as Alchemy from 'alchemy'
import { Effect, Layer } from 'effect'

import { worktreeN } from '@app-template/kernel/config'

import { buildPorts } from '#deployment/deployment-ports'

/** A process's traces, logs and metrics over OTLP to the tree's collector, as `serviceName`. */
export const layerTelemetry = (serviceName: string) =>
  worktreeN.pipe(
    Effect.map((n) =>
      Alchemy.Telemetry.layerOtlp({ url: `http://localhost:${buildPorts(n).otlp}`, serviceName }),
    ),
    Layer.unwrap,
  )
