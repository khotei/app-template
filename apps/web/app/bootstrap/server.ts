import { layerWebServer } from '@app-template/ui-kernel/web-bootstrap/server'

import { Root } from '#app/bootstrap/root.component'
import { PagesRoute } from '#pages/pages.route'

export { prerender } from '@app-template/ui-kernel/web-bootstrap/server'

export default layerWebServer(Root, { routes: PagesRoute })
