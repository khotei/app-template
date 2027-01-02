import { Array as Arr, Cause, Exit, Option, pipe } from 'effect'

/** A helper: the defects `exit` died with, in the order its cause holds them. */
export const defectsOf = <A, E>(exit: Exit.Exit<A, E>): ReadonlyArray<unknown> =>
  pipe(
    Exit.getCause(exit),
    Option.match({
      onNone: () => [],
      onSome: (cause) => Arr.filter(cause.reasons, (reason) => Cause.isDieReason(reason)),
    }),
    Arr.map((reason) => reason.defect),
  )
