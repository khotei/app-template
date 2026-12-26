/*
 * What the page, the dev server and `index.html` agree on. The file imports nothing, as Vite's
 * config reads it: a save of any module behind that config restarts the dev server.
 */

/** `l<nn>-<name>`: a lesson's folder, and the first part of its page's path. */
export const lessonFolder = /^l\d\d-[a-z-]+$/

/** Where the dev server answers with a lesson's files, `/<folder>` after it. */
export const lessonFilesPath = '/__lesson-files'

/** What the dev server tells the page when a file of the app is saved. */
export const savedEvent = 'ui-learning:saved'
