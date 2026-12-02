import { Data, Effect } from 'effect'
import { CliError, Flag, Prompt, TerminalCapabilities } from 'effect/cli'

export class ConfirmationRequiredError extends Data.TaggedError('ConfirmationRequiredError')<{
  readonly question: string
}> {
  override get [CliError.userMessage]() {
    return `${this.question} No terminal to ask: pass --yes to confirm.`
  }
}

export class ConfirmationRefusedError extends Data.TaggedError('ConfirmationRefusedError') {
  override get [CliError.userMessage]() {
    return 'Not confirmed: nothing changed.'
  }
}

/** The `--yes` flag confirming a command's destructive step without asking. */
export const yes = Flag.Boolean('yes').pipe(
  Flag.withDefault(false),
  Flag.withDescription('Confirm without asking, as Make and CI must. Default: ask on a terminal'),
)

/** The confirmation of a command's destructive step. */
export class Confirmation {
  /**
   * Asks `question` on a terminal unless `--yes` `confirmed` it, failing when it is refused or
   * when there is no terminal to ask: a bare `Prompt.run` answers its default without one.
   */
  static readonly ask = Effect.fnUntraced(function* (
    question: string,
    { confirmed }: { readonly confirmed: boolean },
  ) {
    if (confirmed) return
    const { canPrompt } = yield* TerminalCapabilities.TerminalCapabilities
    if (!canPrompt) return yield* new ConfirmationRequiredError({ question })

    const answer = yield* Prompt.run(Prompt.Confirm({ message: question, initial: false }))
    if (!answer) return yield* new ConfirmationRefusedError()
  })
}
