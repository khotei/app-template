import { layerWebServer } from '@app-template/ui-kernel/web-bootstrap/server'

import { WebRoot } from '#app/root/web-root.component'
import { PagesRoute } from '#pages/pages.route'

export { prerender } from '@app-template/ui-kernel/web-bootstrap/server'

export default layerWebServer(WebRoot, { routes: PagesRoute })
