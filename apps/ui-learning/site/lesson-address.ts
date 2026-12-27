/*
 * What the page, the dev server and `index.html` agree on, with the repository's folders that more
 * than one file of the site names. The file imports nothing, as Vite's config reads it: a save of
 * any module behind that config restarts the dev server.
 */

/** `l<nn>-<name>`: a lesson's folder, and the first part of its page's path. */
export const lessonFolder = /^l\d\d-[a-z-]+$/

/** The part of a page's path that names the lesson's folder. The rest is the lesson's own. */
export const getLessonFolder = (pathname: string) => pathname.split('/')[1] ?? ''

/** The lessons and their site, from the repository's root. */
export const appFolder = 'apps/ui-learning/'

/** The library's source, from the root of `repos/effect` and of its repository on GitHub alike. */
export const libraryFolder = 'packages/effect/src/'

/** Where the dev server answers with a lesson's files, `/<folder>` after it. */
export const lessonFilesPath = '/__lesson-files'

/** What the dev server tells the page when a file of the app is saved. */
export const savedEvent = 'ui-learning:saved'
