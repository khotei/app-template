import {
  Array as Arr,
  Cause,
  Logger,
  type LogLevel,
  Option,
  type Record,
  References,
  Struct,
} from 'effect'

/**
 * A log line as the recorder `recordLogs` holds it; `error` is there only where the line's cause
 * fails with one.
 */
export interface LogLine {
  readonly level: LogLevel.LogLevel
  readonly message: unknown
  readonly annotations: Record.ReadonlyRecord<string, unknown>
  readonly error?: unknown
}

/**
 * A recorder standing in for the logger: each log line as its level, its first message part, the
 * annotations of `keys` it carries, and the error its cause fails with, so a test asserts the
 * level with the message.
 */
export function recordLogs(...keys: ReadonlyArray<string>) {
  const logs: Array<LogLine> = []
  const logger = Logger.make<unknown, void>(({ logLevel, message, cause, fiber }) => {
    const line: LogLine = {
      annotations: Struct.pick(fiber.getRef(References.CurrentLogAnnotations), keys),
      level: logLevel,
      message: Arr.isArray(message) ? message[0] : message,
    }
    logs.push(
      Cause.findErrorOption(cause).pipe(
        Option.match({ onNone: () => line, onSome: (error) => ({ ...line, error }) }),
      ),
    )
  })
  return { layer: Logger.layer([logger]), logs }
}
