import { Array as Arr, pipe, Record, Result } from 'effect'

/** What the comments of a lesson's files say, found in their text. */
export class CodeText {
  /*
   * In the lessons' comments `ui/` stands for the folder that `repos/…/src/` spells out. A name may
   * follow on the comment's next line, and one with no file before it is of the file cited last.
   */
  private static readonly cited =
    /`(?:repos\/effect\/packages\/effect\/src\/)?((?:http|reactivity|ui)\/[\w/]+\.ts)(?: ›[\s*]+(\w+))?|`› (\w+)/g

  /** Each file of the library that the text cites, by its path, with the names it cites in it. */
  static readonly buildSources = (text: string) => {
    const [, citations] = Arr.mapAccum(
      text.matchAll(CodeText.cited),
      '',
      (last, [, path = last, name, further]) => [path, { name: name ?? further, path }],
    )
    return pipe(
      Arr.groupBy(citations, ({ path }) => path),
      Record.toEntries,
      Arr.map(([path, cited]) => ({
        names: Arr.dedupe(
          Arr.filterMap(cited, ({ name }) => Result.fromNullishOr(name, () => undefined)),
        ),
        path,
      })),
    )
  }
}
