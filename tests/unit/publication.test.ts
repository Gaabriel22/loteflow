import { createHash } from "node:crypto"
import { describe, expect, it } from "vitest"
import { getSecurityHeaders } from "../../config/security-headers.mjs"
import {
  collectInlineScriptHashes,
  serializeStaticHeaders,
} from "../../config/static-headers.mjs"
import { parsePublicSiteUrl } from "../../src/lib/site-url"

describe("origem pública", () => {
  it("não inventa origem e normaliza uma origem HTTPS", () => {
    expect(parsePublicSiteUrl(undefined)).toBeUndefined()
    expect(parsePublicSiteUrl(" ")).toBeUndefined()
    expect(parsePublicSiteUrl(" https://catalogo.example.org/ ")?.href).toBe(
      "https://catalogo.example.org/",
    )
  })

  it.each([
    "não é uma URL",
    "http://example.org",
    "https://localhost",
    "https://localhost.",
    "https://loja.localhost",
    "https://127.0.0.1",
    "https://[::1]",
    "https://10.0.0.1",
    "https://192.168.1.1",
    "https://172.16.0.1",
    "https://example.org/pasta",
    "https://example.org/?chave=1",
    "https://example.org/#inicio",
    "https://usuario:senha@example.org",
    "https://example.org:8787",
  ])("rejeita configuração insegura ou ambígua: %s", (value) => {
    expect(() => parsePublicSiteUrl(value)).toThrow(/origem HTTPS pública/)
  })
})

describe("política HTTP estática", () => {
  it("preserva bytes de scripts, deduplica hashes e ignora script externo/vazio", () => {
    const code = '\nself.__next_f.push([1,"Amostra fictícia"])\n'
    const hash = `'sha256-${createHash("sha256").update(code).digest("base64")}'`
    const html = `<script>${code}</script><script>${code}</script><script src="/chunk.js"></script><script> </script>`
    expect(collectInlineScriptHashes(html)).toEqual([hash])
  })

  it("autoriza somente scripts de origem própria ou hashes, mantendo Workers locais", () => {
    const headers = getSecurityHeaders({ scriptHashes: ["'sha256-ficticio'"] })
    const directives = headers["Content-Security-Policy"].split("; ")
    expect(directives.find((value) => value.startsWith("script-src"))).toBe(
      "script-src 'self' 'sha256-ficticio'",
    )
    expect(directives).toContain("worker-src 'self' blob:")
    expect(directives).toContain("frame-ancestors 'none'")
    expect(headers["X-Content-Type-Options"]).toBe("nosniff")
    expect(headers["Content-Security-Policy"]).not.toContain("unsafe-eval")
  })

  it("não permite gerar política incompleta ou além do limite da plataforma", () => {
    expect(() => serializeStaticHeaders([])).toThrow(/sem scripts inline/)
    expect(() => serializeStaticHeaders(["x".repeat(2100)])).toThrow(/2.000/)
    const text = serializeStaticHeaders(["'sha256-ficticio'"])
    expect(text).toContain(
      "/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable",
    )
    expect(text.match(/Cache-Control:/g)).toHaveLength(1)
  })
})
