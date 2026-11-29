import { fileURLToPath } from 'node:url'

import * as Docker from '@alchemy.run/docker'

/** The OTel collector's contrib build, by version and by the digest of its multi-arch index. */
const collectorImage =
  'otel/opentelemetry-collector-contrib:0.166.0@sha256:3e18fe04181de50bdd72e23ad4a4d6214b54351e63d496f1c58127cc4541ad7f'

const configFile = fileURLToPath(new URL('collector.yaml', import.meta.url))
const configPath = '/etc/otelcol/collector.yaml'

/** The collector that turns the processes' OTLP on `otlpPort` into floci's X-Ray and logs. */
export const Collector = ({ otlpPort, logGroup }: { otlpPort: number; logGroup: string }) =>
  Docker.Container('collector', {
    image: collectorImage,
    command: [`--config=${configPath}`],
    environment: {
      AWS_ACCESS_KEY_ID: 'test',
      AWS_SECRET_ACCESS_KEY: 'test',
      LOG_GROUP_NAME: logGroup,
    },
    volumes: [{ hostPath: configFile, containerPath: configPath, readOnly: true }],
    ports: [{ external: otlpPort, internal: 4318 }],
    start: true,
  })
