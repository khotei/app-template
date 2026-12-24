import { Boolean as Bool, Config, Option, Schema } from 'effect'

/** A setting its owner turns on by a key of its own. */
export class ConfigToggle {
  /**
   * `setting` while the key `toggle` is `true`, failing where it is missing or wrong; none while
   * the toggle is `false` or unset, `setting` never read.
   */
  static readonly build = <A>(
    toggle: string,
    setting: Config.Config<A>,
  ): Config.Config<Option.Option<A>> =>
    Config.schema(Schema.Boolean, toggle).pipe(
      Config.withDefault(false),
      Config.flatMap((isOn) =>
        Bool.match(isOn, {
          onFalse: () => Config.succeed(Option.none<A>()),
          onTrue: () => Config.map(setting, (value) => Option.some(value)),
        }),
      ),
    )
}
