import { createHash } from "node:crypto"
import { getSecurityHeaders } from "./security-headers.mjs"

export function collectInlineScriptHashes(html) {
  const hashes = new Set()
  for (const match of html.matchAll(
    /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
  )) {
    if (/\bsrc\s*=/i.test(match[1]) || !match[2].trim()) continue
    const digest = createHash("sha256")
      .update(match[2], "utf8")
      .digest("base64")
    hashes.add(`'sha256-${digest}'`)
  }
  return [...hashes]
}

export function serializeStaticHeaders(scriptHashes) {
  if (!scriptHashes.length)
    throw new Error(
      "Build sem scripts inline: confira o HTML antes de gerar a CSP.",
    )
  const headers = getSecurityHeaders({ scriptHashes })
  const lines = [
    "/*",
    ...Object.entries(headers).map(([name, value]) => `  ${name}: ${value}`),
    "",
    "/_next/static/*",
    "  Cache-Control: public, max-age=31536000, immutable",
    "",
  ]
  if (lines.some((line) => line.length > 2000)) {
    throw new Error(
      "Header excede 2.000 caracteres. Revise as regras por rota antes de publicar.",
    )
  }
  return lines.join("\n")
}
