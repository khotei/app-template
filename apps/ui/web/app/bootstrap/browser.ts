import { Effect, Layer } from 'effect'

import { layerWebBrowser } from '@app-template/ui-kernel/web-bootstrap/browser'

import { WebRoot } from '#app/root/web-root.component'
import { PagesRoute } from '#pages/pages.route'

layerWebBrowser(WebRoot, { routes: PagesRoute }).pipe(Layer.launch, Effect.runFork)
