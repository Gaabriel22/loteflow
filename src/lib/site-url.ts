function isLocalHostname(hostname: string): boolean {
  return (
    !hostname.includes(".") ||
    hostname.endsWith(".") ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    /^(?:127\.|10\.|192\.168\.|0\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(
      hostname,
    )
  )
}

export function parsePublicSiteUrl(value: string | undefined): URL | undefined {
  if (!value?.trim()) return undefined
  const message =
    "NEXT_PUBLIC_SITE_URL deve ser uma origem HTTPS pública, sem caminho, credenciais, porta, query ou fragmento."
  let url: URL
  try {
    url = new URL(value.trim())
  } catch {
    throw new Error(message)
  }
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.port ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    isLocalHostname(url.hostname)
  )
    throw new Error(message)
  return url
}

export const siteUrl = parsePublicSiteUrl(process.env.NEXT_PUBLIC_SITE_URL)
