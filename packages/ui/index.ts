/*
 * WORKAROUND(vitejs/vite#23757): nothing exported here may reach `effect/schema` at run time. The
 * page imports this entry, and would hold it beside the generated client's `effect/Schema`: two
 * names that differ by case alone, on which Vite's dependency bundling ends the dev server when
 * its cache is empty. `WebEnv` reaches it through `packages/config` and `packages/schema`, so it
 * sits at `ui/config`, and stays there either way, as no code of the page reads it. This note goes
 * when Vite reads the entry Rolldown renames.
 */
export { apiRoute } from '#ui/ui-api-route'
export { ClassName } from '#ui/ui-class-name'
