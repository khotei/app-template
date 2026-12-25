import { Effect, Layer } from 'effect'
import { BrowserHost } from 'effect/ui/html'

import { AskBox } from '#ui-learning/l01-loop/ask-box'

const root = document.getElementById('root')
if (root === null) throw new Error('#root is missing from index.html')

/*
 * The newest lesson's component; the older ones stay in the workbench, `/__workbench/`.
 *
 * ⚛️ `createRoot(root).render(…)`.
 * 🔬 The mount is a Layer: the box is on the page while the Layer is up, and `launch` keeps it up:
 *    `ui/html/BrowserHost.ts:519`, `ui/` as in the lesson's header.
 */
BrowserHost.mount(AskBox, {}, root).pipe(Layer.launch, Effect.runFork)
