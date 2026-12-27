export class LessonBack {
  /**
   * Puts a link to the lesson's page of the site over a lesson that is open alone. It stands outside
   * the root, so that the lesson and what its comments say of the page stay as they are.
   */
  static readonly add = (root: Element, lessonPage: string) => {
    const back = document.createElement('a')
    back.className = 'lesson-back'
    back.href = lessonPage
    back.textContent = '← The lesson’s page'
    root.before(back)
  }
}
