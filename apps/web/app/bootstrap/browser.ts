import { Effect, Layer } from 'effect'

import { layerWebBrowser } from '@app-template/ui-kernel/web-bootstrap/browser'

import { Root } from '#app/bootstrap/root.component'
import { PagesRoute } from '#pages/pages.route'

layerWebBrowser(Root, { routes: PagesRoute }).pipe(Layer.launch, Effect.runFork)
