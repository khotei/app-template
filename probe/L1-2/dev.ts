// Mode 1 dev entry, as probe/L1-1/dev.ts: run the api's platform init in a host process through
// Alchemy's ECS bootstrap (aws/src/Bootstrap/Ecs.ts:31-67). Usage: bun dev.ts
import './runtime-phase.ts'
import { bootstrap } from '@alchemy.run/aws/Bootstrap/Ecs'

process.env.AWS_ACCESS_KEY_ID ??= 'test'
process.env.AWS_SECRET_ACCESS_KEY ??= 'test'
process.env.AWS_REGION ??= process.env.ALCHEMY_AWS_REGION

await bootstrap((await import('./src/api.ts')).default)
