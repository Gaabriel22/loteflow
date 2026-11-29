import { access } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { Miniflare } from "miniflare"
import cloudflareConfig from "../cloudflare.config.ts"

const directory = fileURLToPath(new URL("../out/", import.meta.url))
await access(new URL("../out/_headers", import.meta.url))
const { worker } = cloudflareConfig
const preview = new Miniflare({
  host: "127.0.0.1",
  port: 8787,
  logRequests: false,
  enableDevRegistry: false,
  telemetry: { enabled: false },
  workers: [
    {
      config: {
        ...worker,
        // Miniflare exige um módulo técnico mesmo quando o roteador serve somente assets.
        manifest: {
          mainModule: "placeholder.js",
          modules: {
            "placeholder.js": { type: "esm", contents: "export default {}" },
          },
        },
        assets: { ...worker.assets, directory, hasUserWorker: false },
      },
    },
  ],
})

console.log(`Preview estático Cloudflare: ${await preview.ready}`)
async function shutdown() {
  await preview.dispose()
  process.exit(0)
}
process.once("SIGINT", shutdown)
process.once("SIGTERM", shutdown)
