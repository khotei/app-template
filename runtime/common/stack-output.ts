import * as Output from 'alchemy/Output'
import { Effect } from 'effect'

/** What a deploy reads of a resource's Outputs. */
export class StackOutput {
  /**
   * `what`, which its library types optional but sets once its resource exists; missing, the
   * deploy dies naming it.
   */
  static readonly ensureDefined =
    (what: string) =>
    <A, Req>(output: Output.Output<A | undefined, Req>) =>
      output.pipe(Output.mapEffect(() => Effect.die(['todo', what])))
}
