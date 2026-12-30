import type { AppEnvResource } from '#runtime/common/app-env'

/** An app a tree's stage runs as a process under Bun, from the app's folder in `apps/`. */
export class AppProcess {
  /**
   * The command that runs `<app>.main.ts` under `bun --watch`, over the root's `.env`, which Bun
   * reads only when named (`bunfig.toml`'s `env = false`), its inspector on the app's own port of
   * `ports` at the path `/<app>`, so a debugger's address holds across the restart a save makes.
   * The app's `dev` script holds the same words, for a start by hand, and the file of the settings
   * the stack hands the process itself.
   */
  static readonly buildCommand = (
    app: 'server' | 'workers',
    ports: ReturnType<typeof AppEnvResource.buildPorts>,
  ): string =>
    `bun --env-file=../../.env --inspect=localhost:${ports[`${app}Inspector`]}/${app} --watch ${app}.main.ts`
}
