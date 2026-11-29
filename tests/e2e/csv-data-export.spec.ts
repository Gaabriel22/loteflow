import { readFile } from "node:fs/promises"
import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import Papa from "papaparse"
import { utils, write } from "xlsx"

test("prepara 20.000 registros e recupera falha ao iniciar download", async ({
  page,
}) => {
  await upload(
    page,
    [
      "SKU;Extra",
      ...Array.from(
        { length: 20_000 },
        (_, index) => `00${index};texto ${index}`,
      ),
    ].join("\n"),
  )
  await prepare(page)
  await expect(panel(page).getByRole("status")).toContainText(
    "Registros atuais: 20.000 de 20.000",
  )
  await panel(page).getByRole("checkbox").check()
  await page.evaluate(() => {
    const createUrl = URL.createObjectURL
    URL.createObjectURL = () => {
      URL.createObjectURL = createUrl
      throw new Error("Falha fictícia")
    }
  })
  await panel(page)
    .getByRole("button", { name: "Baixar CSV dos dados", exact: true })
    .click()
  await expect(panel(page).getByRole("alert")).toContainText(
    "Não foi possível iniciar o download",
  )
  const result = await authorizeAndDownload(page)
  expect(result).toHaveLength(20_001)
  expect(result.at(-1)).toEqual(["0019999", "texto 19999"])
})

const panel = (page: Page) =>
  page.getByRole("region", {
    name: "Exportar dados da cópia de trabalho",
    exact: true,
  })
async function upload(page: Page, body: string) {
  await page.goto("/#importar-csv")
  await page.getByLabel("Arquivo CSV ou XLSX", { exact: true }).setInputFiles({
    name: "dados.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(body),
  })
  await expect(panel(page)).toBeVisible()
}
async function prepare(page: Page) {
  await panel(page)
    .getByRole("button", { name: "Preparar CSV dos dados", exact: true })
    .click()
  await expect(panel(page).getByRole("table")).toBeVisible()
}
async function authorizeAndDownload(page: Page) {
  await panel(page)
    .getByRole("checkbox", {
      name: "Conferi a prévia e autorizo a proteção com apóstrofo no CSV",
      exact: true,
    })
    .check()
  const pending = page.waitForEvent("download")
  await panel(page)
    .getByRole("button", { name: "Baixar CSV dos dados", exact: true })
    .click()
  const download = await pending
  expect(download.suggestedFilename()).toBe("loteflow-dados.csv")
  return Papa.parse<string[]>(
    await readFile((await download.path())!, "utf8"),
    {
      delimiter: ";",
      dynamicTyping: false,
    },
  ).data
}
async function mapField(page: Page, field: string, option: string) {
  await page.getByRole("combobox", { name: field, exact: true }).click()
  await page.getByRole("option", { name: option, exact: true }).click()
}

test("exporta dados não mapeados integrais com cabeçalhos repetidos e vazios, ragged rows e proteção", async ({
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
  const rows = Array.from(
    { length: 205 },
    (_, index) => `00${index};Item ${index};0012,5000;extra;última;`,
  )
  rows[0] =
    '000;"Item; com ""aspas""\nsegunda linha";0012,5000;" =1+1";"<img src=https://invalid.example/x>";'
  rows[1] = "curta"
  rows[2] = "A;B;C;D;E;F;excedente"
  await upload(page, ["SKU;Descrição;Preço;Extra;Extra;", ...rows].join("\n"))
  await prepare(page)
  await expect(
    panel(page).getByRole("button", {
      name: "Baixar CSV dos dados",
      exact: true,
    }),
  ).toBeDisabled()
  await expect(panel(page).getByRole("status")).toContainText(
    "Registros atuais: 205 de 205",
  )
  await expect(panel(page).getByRole("table").getByRole("row")).toHaveCount(102)
  await panel(page)
    .getByRole("combobox", { name: "Coluna para conferir no CSV", exact: true })
    .click()
  await page
    .getByRole("option", { name: "Coluna 4: Extra", exact: true })
    .click()
  await expect(panel(page).getByRole("table")).toContainText("' =1+1")
  await panel(page)
    .getByRole("navigation", {
      name: "Paginação da conferência do CSV",
      exact: true,
    })
    .getByRole("button", { name: "Última página", exact: true })
    .click()
  await expect(panel(page).getByRole("table").getByRole("row")).toHaveCount(7)
  const result = await authorizeAndDownload(page)
  expect(result).toHaveLength(206)
  expect(result[0]).toEqual(["SKU", "Descrição", "Preço", "Extra", "Extra", ""])
  expect(result[1]).toEqual([
    "000",
    'Item; com "aspas"\nsegunda linha',
    "0012,5000",
    "' =1+1",
    "<img src=https://invalid.example/x>",
    "",
  ])
  expect(result[2]).toEqual(["curta"])
  expect(result[3].at(-1)).toBe("excedente")
  expect(result.at(-1)?.[0]).toBe("00204")
  expect(unexpected).toEqual([])
  expect(
    await page.evaluate(() => ({
      local: localStorage.length,
      session: sessionStorage.length,
    })),
  ).toEqual({ local: 0, session: 0 })
})

test("exporta edição e remoção confirmadas e invalida snapshot ao editar ou restaurar", async ({
  page,
}) => {
  await upload(page, "SKU;Descrição;Extra\n001; A ;intacto\n;;\n003; B ;extra")
  await mapField(page, "Descrição", "Coluna 2: Descrição")
  await page
    .getByRole("button", { name: "Editar valores", exact: true })
    .click()
  await page
    .getByRole("textbox", { name: "Registro 3, Descrição", exact: true })
    .fill(" Manual ")
  await page
    .getByRole("checkbox", { name: "Aparar Coluna 2: Descrição", exact: true })
    .check()
  await page
    .getByRole("checkbox", {
      name: "Remover registros totalmente vazios em todas as colunas",
      exact: true,
    })
    .check()
  await page
    .getByRole("button", { name: "Gerar prévia de correções", exact: true })
    .click()
  await page
    .getByRole("button", { name: "Aplicar correções da prévia", exact: true })
    .click()
  await prepare(page)
  const result = await authorizeAndDownload(page)
  expect(result).toEqual([
    ["SKU", "Descrição", "Extra"],
    ["001", "A", "intacto"],
    ["003", "Manual", "extra"],
  ])
  await page
    .getByRole("textbox", { name: "Registro 2, Descrição", exact: true })
    .fill("novo")
  await expect(
    panel(page).getByRole("button", {
      name: "Baixar CSV dos dados",
      exact: true,
    }),
  ).toHaveCount(0)
  await prepare(page)
  await expect(panel(page).getByRole("checkbox")).not.toBeChecked()
  await page
    .getByRole("button", { name: "Restaurar todas as alterações", exact: true })
    .click()
  await expect(panel(page).getByRole("table")).toHaveCount(0)
  await prepare(page)
  expect(await authorizeAndDownload(page)).toEqual([
    ["SKU", "Descrição", "Extra"],
    ["001", " A ", "intacto"],
    ["", "", ""],
    ["003", " B ", "extra"],
  ])
})

test("cancela preparação pendente, recupera falha e invalida ao mudar mapeamento", async ({
  page,
}) => {
  await upload(page, "SKU\n001")
  let release!: () => void
  const blocked = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route("**/*.js*", async (route) => {
    await blocked
    await route.continue()
  })
  await panel(page)
    .getByRole("button", { name: "Preparar CSV dos dados", exact: true })
    .click()
  await panel(page)
    .getByRole("button", { name: "Cancelar preparação dos dados", exact: true })
    .click()
  await expect(
    panel(page).getByRole("button", {
      name: "Preparar CSV dos dados",
      exact: true,
    }),
  ).toBeFocused()
  release()
  await page.unrouteAll({ behavior: "wait" })
  await expect(panel(page).getByRole("table")).toHaveCount(0)
  await page.route("**/*.js*", (route) => route.abort())
  await panel(page)
    .getByRole("button", { name: "Preparar CSV dos dados", exact: true })
    .click()
  await expect(panel(page).getByRole("alert")).toContainText(
    "Não foi possível preparar o CSV",
  )
  await page.unrouteAll()
  await prepare(page)
  await mapField(page, "SKU", "Coluna 1: SKU")
  await expect(panel(page).getByRole("table")).toHaveCount(0)
  await prepare(page)
  await page
    .getByRole("button", { name: "Limpar arquivo", exact: true })
    .click()
  await expect(panel(page)).toHaveCount(0)
})

test("prévia e autorização têm teclado, axe e reflow e permitem cabeçalho isolado", async ({
  page,
}) => {
  await upload(page, "=SKU;Descrição")
  await prepare(page)
  await expect(panel(page)).toContainText("Nenhum registro atual")
  const picker = panel(page).getByRole("combobox", {
    name: "Coluna para conferir no CSV",
    exact: true,
  })
  for (const width of [1440, 390, 195]) {
    await page.setViewportSize({ width, height: 900 })
    await picker.click()
    const bounds = await page.getByRole("listbox").boundingBox()
    expect(bounds!.x).toBeGreaterThanOrEqual(0)
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width)
    await page.keyboard.press("Escape")
    await expect(picker).toBeFocused()
    const rootWidth = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }))
    expect(rootWidth.scroll).toBeLessThanOrEqual(rootWidth.client)
  }
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(audit.violations).toEqual([])
  const consent = panel(page).getByRole("checkbox")
  await consent.focus()
  await page.keyboard.press("Space")
  await expect(consent).toBeChecked()
  const pending = page.waitForEvent("download")
  await panel(page)
    .getByRole("button", { name: "Baixar CSV dos dados", exact: true })
    .press("Enter")
  const download = await pending
  expect(
    Papa.parse<string[]>(await readFile((await download.path())!, "utf8"), {
      delimiter: ";",
    }).data,
  ).toEqual([["'=SKU", "Descrição"]])
  await panel(page)
    .getByRole("button", { name: "Descartar CSV preparado", exact: true })
    .click()
  await expect(
    panel(page).getByRole("button", {
      name: "Preparar CSV dos dados",
      exact: true,
    }),
  ).toBeFocused()
})

test("exporta somente aba XLSX aberta e reinicia ao trocar aba", async ({
  page,
}) => {
  const workbook = utils.book_new()
  utils.book_append_sheet(
    workbook,
    utils.aoa_to_sheet([
      ["SKU", "Extra"],
      ["001", "primeira"],
    ]),
    "Primeira",
  )
  utils.book_append_sheet(
    workbook,
    utils.aoa_to_sheet([
      ["SKU", "Extra"],
      ["002", "segunda"],
    ]),
    "Segunda",
  )
  await page.goto("/#importar-csv")
  await page.getByLabel("Arquivo CSV ou XLSX", { exact: true }).setInputFiles({
    name: "dados.xlsx",
    mimeType: "application/octet-stream",
    buffer: Buffer.from(write(workbook, { bookType: "xlsx", type: "array" })),
  })
  const sheet = page.getByRole("combobox", {
    name: "Aba da planilha",
    exact: true,
  })
  await sheet.click()
  await page.getByRole("option", { name: "Primeira", exact: true }).click()
  await page.getByRole("button", { name: "Abrir aba", exact: true }).click()
  await prepare(page)
  expect(await authorizeAndDownload(page)).toEqual([
    ["SKU", "Extra"],
    ["001", "primeira"],
  ])
  await sheet.click()
  await page.getByRole("option", { name: "Segunda", exact: true }).click()
  await page.getByRole("button", { name: "Abrir aba", exact: true }).click()
  await expect(panel(page).getByRole("table")).toHaveCount(0)
  await prepare(page)
  expect(await authorizeAndDownload(page)).toEqual([
    ["SKU", "Extra"],
    ["002", "segunda"],
  ])
})
