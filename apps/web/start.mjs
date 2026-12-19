// Starts the self-hosted server built by `pnpm build:node` (docs/self-host.md).
const { start } = await import("./dist/server/server.node.js")

await start()
