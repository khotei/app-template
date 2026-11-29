// Mode 1 dev entry: run an app's platform init in a host process, as the generated ECS entry does
// (`bootstrap(main)`, aws/src/Bootstrap/Ecs.ts:31-67). Usage: bun dev.ts <api|worker>
import "./runtime-phase.ts";
import { bootstrap } from "@alchemy.run/aws/Bootstrap/Ecs";

// What a task gets from ECS and a host process lacks: the bootstrap's `Credentials.fromChain()`
// and `Region.fromEnv()` need a source. Bound calls sign with the key Alchemy created for the
// host (ALCHEMY_AWS_*), assuming its role, on AWS_ENDPOINT_URL (floci); both from the stack env.
process.env.AWS_ACCESS_KEY_ID ??= "test";
process.env.AWS_SECRET_ACCESS_KEY ??= "test";
process.env.AWS_REGION ??= process.env.ALCHEMY_AWS_REGION;

const entries = { api: () => import("./src/api.ts"), worker: () => import("./src/worker.ts") };
await bootstrap((await entries[process.argv[2] as keyof typeof entries]()).default);
