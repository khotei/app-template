// What the bundler's define does for a deployed artifact (alchemy/src/Bundle/Bundle.ts:160-172):
// mark the runtime phase before any Alchemy code runs. Imported first by dev.ts.
globalThis.__ALCHEMY_RUNTIME__ = true;
