import { Renderer } from 'effect/ui'

/*
 * STEP 8. How long the views and the flushes took, in the browser's console: for an app, whose rows
 * have no numbers. `main.ts` gives this Layer to the lesson's mount. A save of this file reloads
 * the page and keeps the Model.
 *
 * ⚛️ `<Profiler onRender={…}>` around the whole app.
 * 🔬 `ui/Renderer.ts › slowPhases` times each `view`, without the views of its children, and each
 *    `flush`: all the views of one update, the comparing and the writing to the page.
 * ⚡ On the machine this was written on, in ms, the flush of one key, and of the click on the list's
 *    button. The first three were clicked while "virtual" was on, so nearly every row was new. From
 *    "plain" to "lazy" the click takes less, as each row keeps its element.
 *      plain       10, some of it to write the numbers    20
 *      lazy         2                                     20
 *      component    1                                     40
 *      virtual      less than 1                            9, in which 5,000 old rows go
 *    A screen of 60 frames a second gives each frame 16.
 * ⚠️ Only what takes longer than its budget is reported, and the browser's clock counts by a tenth
 *    of a millisecond. So a pin under "component" runs the view of one `MessageItem`, and
 *    mostly the console does not name it. To see a small view run, put
 *    `console.count('MessageItem')` into it for a moment.
 * ⚠️ The devtools do not show this: their list has no line for a view that ran.
 *
 * In a test `scene.expectLazyReused()` fails when a lazy row is built again with nothing changed,
 * and says why: "reuses each lazy row while nothing has changed" calls it.
 *
 * An app gives real budgets, `{ flush: '16 millis', view: '16 millis' }`, and then hears only of
 * what a user can feel. No test sees this file: it reports, and draws nothing.
 */
export const RenderLogLayer = Renderer.slowPhases({
  flush: 0,
  onSlow: (slow) => console.log(slow),
  view: 0,
})
