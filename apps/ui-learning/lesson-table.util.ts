import { type Option, Record } from 'effect'

import { getLessonFolder } from '#ui-learning/site/lesson-address'

export class LessonTable {
  /** The lesson a URL's path opens. None where no lesson has its folder. */
  static readonly pick = <A>(
    lessons: Readonly<Record<string, A>>,
    pathname: string,
  ): Option.Option<A> => Record.get(lessons, getLessonFolder(pathname))
}
