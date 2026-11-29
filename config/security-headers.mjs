/** @param {{ development?: boolean, scriptHashes?: string[] }} options */
export function getSecurityHeaders({
  development = false,
  scriptHashes = [],
} = {}) {
  const scripts = development
    ? "'self' 'unsafe-inline' 'unsafe-eval'"
    : ["'self'", ...scriptHashes].join(" ")
  const contentSecurityPolicy = [
    "default-src 'self'",
    // A geração estática do Next.js inclui scripts inline; nonces exigem renderização dinâmica.
    `script-src ${scripts}`,
    // Componentes Base UI usam estilos inline para posicionamento e dimensões.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    // Papa Parse lê o CSV em um Web Worker criado com URL blob.
    "worker-src 'self' blob:",
    `connect-src 'self' blob:${development ? " ws://localhost:* ws://127.0.0.1:*" : ""}`,
    "object-src 'none'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ")

  return {
    "Content-Security-Policy": contentSecurityPolicy,
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy":
      "camera=(), microphone=(), geolocation=(), payment=()",
    "X-DNS-Prefetch-Control": "off",
  }
}
