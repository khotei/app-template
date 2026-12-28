import { Effect, Layer } from 'effect'

import { layerWebBrowser } from '@app-template/ui-kernel/web-bootstrap/browser'

import { WebRoot } from '#app/root/web-root.component'
import { WebRoute } from '#pages/web.route'

layerWebBrowser(WebRoot, { routes: WebRoute }).pipe(Layer.launch, Effect.runFork)
