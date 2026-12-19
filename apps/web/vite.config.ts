import { cloudflare } from "@cloudflare/vite-plugin"
import tailwindcss from "@tailwindcss/vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"

// `OPDEX_TARGET=node vite build` builds the self-hosted server (Dockerfile,
// docs/self-host.md) instead of the Worker: a self-contained Node bundle whose
// `cloudflare:workers` env comes from process.env.
const node = process.env.OPDEX_TARGET === "node"

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    alias: node
      ? {
          "cloudflare:workers": fileURLToPath(
            new URL("src/node/bindings.ts", import.meta.url),
          ),
        }
      : {},
  },
  ...(node ? { ssr: { noExternal: true, target: "node" } } : {}),
  plugins: [
    node ? [] : cloudflare({ viteEnvironment: { name: "ssr" } }),
    tailwindcss(),
    tanstackStart(node ? { server: { entry: "server.node.ts" } } : {}),
    viteReact(),
  ],
})
