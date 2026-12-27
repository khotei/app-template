// @vitest-environment happy-dom
import { assert, describe, it } from '@effect/vitest'

import { LessonBack } from '#ui-learning/lesson-back.util'

describe('LessonBack.add', () => {
  it("links to the lesson's page over the lesson, which stays as it is", () => {
    const root = document.createElement('main')
    root.textContent = 'the lesson'
    document.body.append(root)

    LessonBack.add(root, '/lessons/l01-loop')

    assert.strictEqual(
      document.body.innerHTML,
      '<a class="lesson-back" href="/lessons/l01-loop">← The lesson’s page</a><main>the lesson</main>',
    )
  })
})
