import { type Option, Record } from 'effect'

export class LessonTable {
  /**
   * The lesson a URL's path opens: its first part names the folder, and the rest is the lesson's
   * own. None where no lesson has that folder.
   */
  static readonly pick = <A>(
    lessons: Readonly<Record<string, A>>,
    pathname: string,
  ): Option.Option<A> => {
    const [, folder = ''] = pathname.split('/')
    return Record.get(lessons, folder)
  }
}
