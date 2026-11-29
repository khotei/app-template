// What the bundler's define does for a deployed artifact: the runtime phase is marked before any
// Alchemy module runs, so bindings read their env instead of binding again. The entry imports it
// first.
globalThis.__ALCHEMY_RUNTIME__ = true
