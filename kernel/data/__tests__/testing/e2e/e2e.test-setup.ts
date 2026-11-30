import { GenericContainer, type StartedTestContainer, Wait } from 'testcontainers'
import type { TestProject } from 'vitest/node'

import { ministackImage } from '@app-template/kernel/config'
import { ministackRegion } from '@app-template/packages/aws/testing/e2e'

const ministackPort = 4566

const startMiniStack = () =>
  new GenericContainer(ministackImage)
    .withExposedPorts(ministackPort)
    .withEnvironment({ MINISTACK_REGION: ministackRegion })
    // A worker's proxy URL names the host; Docker Desktop resolves it alone, Linux needs this.
    .withExtraHosts([{ host: 'host.docker.internal', ipAddress: 'host-gateway' }])
    .withWaitStrategy(Wait.forHttp('/_ministack/health', ministackPort))
    .start()

const buildEndpoint = (container: StartedTestContainer) =>
  new URL(`http://${container.getHost()}:${container.getMappedPort(ministackPort)}`).href

/** One MiniStack per e2e run: an endpoint each test provisions its own stage on. */
export default async function setup(project: TestProject) {
  const ministack = await startMiniStack()
  project.provide('awsEndpoint', buildEndpoint(ministack))

  return async () => {
    await ministack.stop()
  }
}
