import { Array as Arr, Option, Record } from 'effect'

/** The lessons by folder, in the order they are taught, so the last one is the newest. */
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

  /** The path of the lesson that a URL's path stands for: the root is the newest lesson's. */
  static readonly toLessonPath = (
    lessons: Readonly<Record<string, unknown>>,
    pathname: string,
  ): string =>
    pathname === '/'
      ? Option.match(Arr.last(Record.keys(lessons)), {
          onNone: () => pathname,
          onSome: (folder) => `/${folder}`,
        })
      : pathname
}
