import { Array as Arr, type Option, Record } from 'effect'

/** The lessons by folder, in the order they are taught, so the last one is the newest. */
export class LessonTable {
  /**
   * The lesson a URL's path opens: its first part names the folder, and the rest is the lesson's
   * own. The root opens the newest. None where no lesson has that folder.
   */
  static readonly pick = <A>(
    lessons: Readonly<Record<string, A>>,
    pathname: string,
  ): Option.Option<A> => {
    const [, folder = ''] = pathname.split('/')
    return folder === '' ? Arr.last(Record.values(lessons)) : Record.get(lessons, folder)
  }
}
