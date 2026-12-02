// The client's browser bundle, which `clientBundlePlugin` (web.function.ts) builds into the web
// Lambda's bundle.
declare module 'virtual:web-client-bundle' {
  const code: string
  export default code
}
