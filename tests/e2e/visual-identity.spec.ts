import { expect, test } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"

test("marca, fonte e favicon são locais e navegação leva às ações reais", async ({
  page,
  baseURL,
}) => {
  const external: string[] = []
  page.on("request", (request) => {
    if (new URL(request.url()).origin !== new URL(baseURL!).origin)
      external.push(request.url())
  })
  await page.goto("/")
  await page.evaluate(() => document.fonts.ready)
  await expect(
    page.getByRole("link", { name: "LoteFlow, página inicial", exact: true }),
  ).toBeVisible()
  await expect(page.locator('img[src="/brand/loteflow-mark.svg"]')).toHaveCount(
    2,
  )
  const icon = page.locator('link[rel="icon"][type="image/svg+xml"]')
  const iconHref = await icon.getAttribute("href")
  const iconResponse = await page.request.get(iconHref!)
  expect(iconResponse.ok()).toBeTruthy()
  expect(await iconResponse.text()).toContain("#D6F36A")
  const fontLoaded = await page.evaluate(() =>
    [...document.fonts].some(
      (font) => font.family.includes("manrope") && font.status === "loaded",
    ),
  )
  expect(fontLoaded).toBeTruthy()
  await page.keyboard.press("Tab")
  const skip = page.getByRole("link", { name: "Pular para o conteúdo" })
  await expect(skip).toBeFocused()
  await skip.press("Enter")
  await expect(page.getByRole("main")).toBeFocused()
  await page
    .getByRole("link", { name: "Abrir minha planilha", exact: true })
    .click()
  await expect(page).toHaveURL(/#importar-csv$/)
  await expect(
    page.getByLabel("Arquivo CSV ou XLSX", { exact: true }),
  ).toBeInViewport()
  await page
    .getByRole("link", { name: "Testar gratuitamente", exact: true })
    .click()
  await expect(page).toHaveURL(/#demonstracao$/)
  await page
    .getByRole("button", { name: "Carregar exemplo", exact: true })
    .click()
  await expect(
    page.getByRole("button", { name: "Exemplo carregado", exact: true }),
  ).toBeVisible()
  expect(external).toEqual([])
})

test("nova identidade mantém contraste, reflow, movimento reduzido e destinos legíveis", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  for (const width of [1440, 390, 195, 180]) {
    await page.setViewportSize({ width, height: 900 })
    for (const name of ["Abrir minha planilha", "Testar gratuitamente"]) {
      const action = page.getByRole("link", { name, exact: true })
      await action.focus()
      await expect(action).toBeFocused()
      const bounds = await action.boundingBox()
      const root = await page.evaluate(() => ({
        client: document.documentElement.clientWidth,
        scroll: document.documentElement.scrollWidth,
      }))
      expect(root.scroll).toBeLessThanOrEqual(root.client)
      expect(bounds!.x).toBeGreaterThanOrEqual(0)
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(root.client)
      expect(bounds!.height).toBeGreaterThanOrEqual(44)
    }
  }
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(audit.violations).toEqual([])
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto")
  await expect(page.locator("h1")).toHaveCount(1)
})
