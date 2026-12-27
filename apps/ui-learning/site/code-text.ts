import { Array as Arr, Number as Num, Option, pipe, Record, Result, String as Str } from 'effect'

import type { CodeLines } from '#ui-learning/site/lesson-files'

/** A place in the library that a lesson's comment names, by its line or by what is declared there. */
export interface Citation {
  /** The comment's sentence around it. */
  readonly caption: string
  readonly line: Option.Option<number>
  readonly name: Option.Option<string>
  /** Under `repos/effect/packages/effect/src/`, and never out of it. */
  readonly path: string
}

/** What the site finds in the text of a lesson's files. */
export class CodeText {
  /*
   * In the lessons' comments `ui/` stands for the folder that `repos/…/src/` spells out. A name with
   * no file before it is of the file cited last. A path holds no dot but the one of `.ts`, so none
   * leads out of the library.
   */
  private static readonly cited =
    /`(?:repos\/effect\/packages\/effect\/src\/)?((?:http|reactivity|ui)\/[\w/]+\.ts)(?::(\d+)| › ([\w.]+))?|`› ([\w.]+)/g

  /*
   * A sentence goes on over a comment's lines, but not over an empty one or a table's columns. One
   * that is a citation alone goes with the sentence before it, or after it where it opens a mark.
   */
  private static readonly joint = /\n *\* +(?=\S)|(?<=\/\/.*)\n *\/\/ +/g
  private static readonly end =
    /\n(?: *\*)?|(?<=[.?])(?<!🔬 `[^`]*`\.) +(?!`[^`]*`\.)| {3,}|(?=[⚛🔬⚠🧪⚡])|\/\*+ *|\/\/ (?=\S)/u

  /** Each citation of the text, in its order. */
  static readonly buildCitations = (text: string): ReadonlyArray<Citation> => {
    const joined = Str.replace(text, CodeText.joint, ' ')
    const found = Arr.flatMap(joined.split(CodeText.end), (sentence) =>
      Arr.map([...sentence.matchAll(CodeText.cited)], ([, path, line, name, further]) => ({
        caption: Str.trim(sentence),
        line: Option.flatMap(Option.fromNullishOr(line), (digits) => Num.parse(digits)),
        name: Option.fromNullishOr(name ?? further),
        path: Option.fromNullishOr(path),
      })),
    )
    const [, citations] = Arr.mapAccum(found, '', (last, citation) => {
      const path = Option.getOrElse(citation.path, () => last)
      return [path, { ...citation, path }]
    })
    return citations
  }

  /** Each file of the citations, by its path, with the names they cite in it. */
  static readonly buildSources = (citations: ReadonlyArray<Citation>) =>
    pipe(
      Arr.groupBy(citations, ({ path }) => path),
      Record.toEntries,
      Arr.map(([path, cited]) => ({
        names: Arr.dedupe(Arr.getSomes(Arr.map(cited, ({ name }) => name))),
        path,
      })),
    )

  /** The files of the lessons' api that the text imports. */
  static readonly buildApiFiles = (text: string) =>
    Arr.map([...text.matchAll(/'#ui-learning\/(api\/[\w.-]+)'/g)], ([, path]) => `${path}.ts`)

  /** The names of the workbench's cases that the text of a fixture makes, `<Component>/<key>`. */
  static readonly buildCases = (text: string) =>
    Arr.flatMap(
      [...text.matchAll(/Case\.make\((\w+?)(?:NoDeps)?, \{([\s\S]*?)\n?\}\)$/gm)],
      ([, component, cases]) =>
        cases === undefined
          ? []
          : Arr.map([...cases.matchAll(/^ {1,2}(\w+):/gm)], ([, key]) => `${component}/${key}`),
    )

  /** The steps that the comments number, each by the first words of its line. */
  static readonly buildSteps = (lines: CodeLines) =>
    Arr.filterMap(lines, (tokens, index) => {
      const text = Arr.join(
        Arr.map(tokens, (token) => token.text),
        '',
      )
      const step = /^\s*(?:\*|\/\/) STEP (\d+\. .+?)(?:[,.:?](?=\s|$)|$)/.exec(text)
      return step?.[1] === undefined
        ? Result.failVoid
        : Result.succeed({ line: index + 1, title: Str.replaceAll(step[1], '`', '') })
    })
}
