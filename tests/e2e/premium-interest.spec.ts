import { expect, test, type Page } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"

const section = (page: Page) =>
  page.getByRole("region", {
    name: "Tem interesse em uma possível versão premium?",
    exact: true,
  })
const interest = (page: Page) =>
  section(page).getByRole("link", {
    name: "Tenho interesse na versão premium por e-mail",
    exact: true,
  })

test("explica proposta futura e abre composição estática por teclado sem enviar contato", async ({
  page,
  baseURL,
}) => {
  const unexpected: string[] = []
  page.on("request", (request) => {
    if (
      request.method() !== "GET" ||
      new URL(request.url()).origin !== new URL(baseURL!).origin
    )
      unexpected.push(request.url())
  })
  await page.goto("/#interesse-premium")
  await expect(section(page)).toContainText(
    "Ainda não há plano pago, preço ou data definidos",
  )
  await expect(section(page)).toContainText("sem cadastro ou pagamento")
  await expect(section(page)).toContainText(
    "Se o aplicativo não abrir, copie o endereço",
  )
  const href = await interest(page).getAttribute("href")
  const uri = new URL(href!)
  expect(uri.protocol).toBe("mailto:")
  expect(uri.pathname).toBe("gabrielvieira2205@gmail.com")
  expect([...uri.searchParams.keys()]).toEqual(["subject", "body"])
  expect(uri.searchParams.get("subject")).toBe(
    "Interesse em uma possível versão premium do LoteFlow",
  )
  expect(uri.searchParams.get("body")).toContain(
    "As tarefas que eu gostaria de simplificar são:",
  )
  await interest(page).evaluate((element) => {
    element.addEventListener("click", (event) => {
      event.preventDefault()
      element.setAttribute(
        "data-test-activation",
        element.getAttribute("href")!,
      )
    })
  })
  await interest(page).focus()
  await expect(interest(page)).toBeFocused()
  await interest(page).press("Enter")
  await expect(interest(page)).toHaveAttribute("data-test-activation", href!)
  await expect(page).toHaveURL(/#interesse-premium$/)
  await expect(section(page).getByRole("status")).toHaveCount(0)
  await expect(section(page).getByRole("form")).toHaveCount(0)
  await expect(section(page).getByRole("textbox")).toHaveCount(0)
  expect(unexpected).toEqual([])
  expect(
    await page.evaluate(() => ({
      local: localStorage.length,
      session: sessionStorage.length,
    })),
  ).toEqual({ local: 0, session: 0 })
})

test("CTA tem foco, descrições, axe e reflow e mantém metadados factuais", async ({
  page,
}) => {
  await page.goto("/#interesse-premium")
  for (const width of [1440, 390, 195]) {
    await page.setViewportSize({ width, height: 900 })
    await interest(page).scrollIntoViewIfNeeded()
    await interest(page).focus()
    await expect(interest(page)).toBeFocused()
    await expect(interest(page)).toHaveAccessibleDescription(
      /aplicativo de e-mail[\s\S]*gabrielvieira2205@gmail.com[\s\S]*Nenhum arquivo/,
    )
    const bounds = await interest(page).boundingBox()
    const root = await page.evaluate(() => ({
      client: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
    }))
    expect(root.scroll).toBeLessThanOrEqual(root.client)
    expect(bounds!.x).toBeGreaterThanOrEqual(0)
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(root.client)
    expect(bounds!.height).toBeGreaterThanOrEqual(44)
  }
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(audit.violations).toEqual([])
  await expect(page).toHaveTitle(
    "LoteFlow — Preparação de planilhas de produtos",
  )
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /prévia local de CSV ou XLSX/,
  )
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /index, follow/,
  )
  const schemas = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents()
  expect(schemas.join(" ")).not.toMatch(/"(?:Offer|Product)"|"price"/)
})

test("arquivo importado, edição e querystring não entram na mensagem de contato", async ({
  page,
  baseURL,
}) => {
  const unexpected: string[] = []
  page.on("request", (request) => {
    if (
      request.method() !== "GET" ||
      new URL(request.url()).origin !== new URL(baseURL!).origin
    )
      unexpected.push(request.url())
  })
  await page.goto("/?referencia=marcador-privado-ficticio#interesse-premium")
  const initialHref = await interest(page).getAttribute("href")
  await page.getByLabel("Arquivo CSV ou XLSX", { exact: true }).setInputFiles({
    name: "nome-privado-ficticio.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("SKU;Descrição\nSKU-PRIVADO-FICTICIO;Produto fictício"),
  })
  await page.getByRole("combobox", { name: "SKU", exact: true }).click()
  await page.getByRole("option", { name: "Coluna 1: SKU", exact: true }).click()
  await page
    .getByRole("button", { name: "Editar valores", exact: true })
    .click()
  await page
    .getByRole("textbox", { name: "Registro 1, SKU", exact: true })
    .fill("EDITADO-PRIVADO-FICTICIO")
  await expect(interest(page)).toHaveAttribute("href", initialHref!)
  expect(decodeURIComponent(initialHref!)).not.toMatch(
    /marcador-privado|nome-privado|SKU-PRIVADO|EDITADO-PRIVADO/,
  )
  await interest(page).evaluate((element) =>
    element.addEventListener("click", (event) => event.preventDefault()),
  )
  await interest(page).press("Enter")
  await expect(
    page.getByRole("textbox", { name: "Registro 1, SKU", exact: true }),
  ).toHaveValue("EDITADO-PRIVADO-FICTICIO")
  await expect(section(page)).toContainText(
    "O site não registra seu contato nem confirma o envio",
  )
  expect(unexpected).toEqual([])
})
