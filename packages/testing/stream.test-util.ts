import { Data, Stream } from 'effect'

/** A fixture: the failure `breakAfter` ends a stream with, for a source lost part-way. */
export class StreamBrokenError extends Data.TaggedError('StreamBrokenError') {}

/** A helper: a stream of `values` that then fails with `error`, in place of a source cut part-way. */
export const breakAfter = <A>(values: ReadonlyArray<A>, error: StreamBrokenError) =>
  Stream.fromArray(values).pipe(Stream.concat(Stream.fail(error)))
