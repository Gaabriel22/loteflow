import { expect, test } from "@playwright/test"

test.beforeEach(({}, info) => {
  test.skip(
    !info.project.metadata.staticPreview,
    "Contrato do artefato estático Cloudflare.",
  )
})

test("entrega headers efetivos, hidrata e bloqueia inline não autorizado", async ({
  page,
}) => {
  const response = await page.goto("/")
  const headers = response!.headers()
  expect(headers["x-content-type-options"]).toBe("nosniff")
  expect(headers["x-frame-options"]).toBe("DENY")
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin")
  expect(headers["permissions-policy"]).toContain("camera=()")
  const directives = headers["content-security-policy"].split("; ")
  const script = directives.find((value) => value.startsWith("script-src"))!
  expect(script).toContain("'sha256-")
  expect(script).not.toContain("unsafe-inline")
  expect(script).not.toContain("unsafe-eval")
  await page
    .getByRole("button", { name: "Carregar exemplo", exact: true })
    .click()
  await expect(
    page.getByRole("button", { name: "Exemplo carregado", exact: true }),
  ).toBeVisible()
  await page
    .addScriptTag({ content: "window.__inlineNaoAutorizado = true" })
    .catch(() => undefined)
  expect(
    await page.evaluate(() => Reflect.get(window, "__inlineNaoAutorizado")),
  ).toBeUndefined()
})

test("rotas e arquivos ausentes retornam 404 e não expõem configuração", async ({
  request,
}) => {
  for (const path of [
    "/pagina-inexistente",
    "/_next/static/chunk-inexistente.js",
    "/_headers",
    "/cloudflare.config.ts",
    "/.env",
  ]) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(404)
  }
})

test("chunks, fonte e marca usam MIME e cache adequados", async ({
  page,
  request,
}) => {
  await page.goto("/")
  const paths = await page.evaluate(() => ({
    script: document
      .querySelector<HTMLScriptElement>('script[src*="/_next/static/"]')!
      .getAttribute("src")!,
    style: document
      .querySelector<HTMLLinkElement>('link[rel="stylesheet"]')!
      .getAttribute("href")!,
    font: document
      .querySelector<HTMLLinkElement>('link[as="font"]')!
      .getAttribute("href")!,
  }))
  for (const [kind, path] of Object.entries(paths)) {
    const response = await request.get(path)
    expect(response.status()).toBe(200)
    expect(response.headers()["cache-control"]).toContain("immutable")
    expect(response.headers()["content-type"]).toMatch(
      kind === "script"
        ? /javascript/
        : kind === "style"
          ? /text\/css/
          : /font\//,
    )
    expect(response.headers()["x-content-type-options"]).toBe("nosniff")
  }
  const brand = await request.get("/brand/loteflow-mark.svg")
  expect(brand.headers()["content-type"]).toContain("image/svg+xml")
  expect(brand.headers()["cache-control"]).not.toContain("immutable")
  const documentResponse = await request.get("/")
  expect(documentResponse.headers()["cache-control"]).not.toContain("immutable")
})

test("metadata permanece factual sem domínio público inventado", async ({
  page,
  request,
}) => {
  await page.goto("/")
  await expect(page).toHaveTitle(
    "LoteFlow — Preparação de planilhas de produtos",
  )
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /index, follow/,
  )
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
  const sitemap = await request.get("/sitemap.xml")
  expect(sitemap.ok()).toBeTruthy()
  expect(await sitemap.text()).not.toContain("<loc>")
  const robots = await request.get("/robots.txt")
  expect(await robots.text()).toContain("Allow: /")
})
