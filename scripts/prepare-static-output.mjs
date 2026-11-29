import { readFile, readdir, writeFile } from "node:fs/promises"
import { join } from "node:path"
import {
  collectInlineScriptHashes,
  serializeStaticHeaders,
} from "../config/static-headers.mjs"

const output = new URL("../out/", import.meta.url)
const entries = await readdir(output, { recursive: true, withFileTypes: true })
const hashes = new Set()
for (const entry of entries) {
  if (!entry.isFile() || !entry.name.endsWith(".html")) continue
  const html = await readFile(join(entry.parentPath, entry.name), "utf8")
  for (const hash of collectInlineScriptHashes(html)) hashes.add(hash)
}
await writeFile(
  new URL("_headers", output),
  serializeStaticHeaders([...hashes]),
  "utf8",
)
console.log(
  `Headers estáticos preparados com ${hashes.size} hashes de scripts.`,
)
