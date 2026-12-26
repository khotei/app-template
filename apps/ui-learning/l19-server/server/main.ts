/// <reference types="effect/ui/html/HtmlServerViteDocument" />

import { document } from 'virtual:effect/ui/document'

import { ServedChatApp } from '#ui-learning/l19-server/served-chat.layer'

/**
 * What `vite.config.ts` names as the server. The `document` that Vite's plugin makes puts a page in
 * the place of `<!--app-html-->` in `index.html`, and the state in a `<script>` after it.
 */
export default ServedChatApp.layer({ document })
