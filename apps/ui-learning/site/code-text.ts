import { Array as Arr, pipe, Record, Result, String as Str } from 'effect'

/** The text of a lesson's file, TypeScript or CSS, cut for the eye and searched for its sources. */
export class CodeText {
  // Comments first, so that an apostrophe in one opens no string.
  private static readonly marked =
    /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)/

  /*
   * In the lessons' comments `ui/` stands for the folder that `repos/…/src/` spells out. A name may
   * follow on the comment's next line, and one with no file before it is of the file cited last.
   */
  private static readonly cited =
    /`(?:repos\/effect\/packages\/effect\/src\/)?((?:http|reactivity|ui)\/[\w/]+\.ts)(?: ›[\s*]+(\w+))?|`› (\w+)/g

  /** The whole text in order, its comments and strings apart from the code between them. */
  static readonly split = (text: string) =>
    Arr.map(text.split(CodeText.marked), (part, index) => {
      if (index % 2 === 0) return { kind: 'code', text: part }
      return { kind: Str.startsWith('/')(part) ? 'comment' : 'string', text: part }
    })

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
