import { readFile } from "node:fs/promises"
import { expect, test, type Page } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"
import { unzipSync, strFromU8 } from "fflate"
import { parse } from "papaparse"
import { utils, write } from "xlsx"

const panel = (page: Page) =>
  page.getByRole("region", { name: "Dividir dados em lotes", exact: true })
async function upload(page: Page, body: string) {
  await page.goto("/#importar-csv")
  await page.getByLabel("Arquivo CSV ou XLSX", { exact: true }).setInputFiles({
    name: "lotes.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(body),
  })
  await expect(panel(page)).toBeVisible()
}
async function prepare(page: Page, size = "2") {
  await panel(page)
    .getByRole("textbox", { name: "Registros de dados por lote", exact: true })
    .fill(size)
  await panel(page)
    .getByRole("button", { name: "Preparar lotes CSV", exact: true })
    .click()
  await expect(
    panel(page).getByRole("table", { name: "Lotes preparados", exact: true }),
  ).toBeVisible()
}
async function downloadBatches(page: Page) {
  await panel(page).getByRole("checkbox").check()
  const pending = page.waitForEvent("download")
  await panel(page)
    .getByRole("button", { name: "Baixar ZIP dos lotes", exact: true })
    .click()
  const download = await pending
  expect(download.suggestedFilename()).toBe("loteflow-lotes.zip")
  const files = unzipSync(await readFile((await download.path())!))
  return Object.entries(files).map(([name, data]) => ({
    name,
    rows: parse<string[]>(strFromU8(data), {
      delimiter: ";",
      dynamicTyping: false,
    }).data,
  }))
}
async function mapField(page: Page, field: string, option: string) {
  await page.getByRole("combobox", { name: field, exact: true }).click()
  await page.getByRole("option", { name: option, exact: true }).click()
}

test("ZIP reconstitui dados sem mapeamento, repete cabeçalho e preserva colunas/linhas irregulares", async ({
  page,
  baseURL,
}) => {
  const unexpected: string[] = []
  page.on("request", (r) => {
    if (
      r.method() !== "GET" ||
      new URL(r.url()).origin !== new URL(baseURL!).origin
    )
      unexpected.push(r.url())
  })
  await upload(
    page,
    '=SKU;Extra;Extra;\n001;" =1+1";A;\ncurta\n003;"<img src=https://invalid.example/x>";B;;excedente\n;;;\n005;final;Z;',
  )
  const full = page.getByRole("region", {
    name: "Exportar dados da cópia de trabalho",
    exact: true,
  })
  await full
    .getByRole("button", { name: "Preparar CSV dos dados", exact: true })
    .click()
  await expect(full.getByRole("table")).toBeVisible()
  await prepare(page)
  await expect(panel(page).getByRole("status")).toContainText(
    "Lotes preparados: 3. Registros atuais: 5 de 5",
  )
  await expect(
    panel(page).getByRole("button", {
      name: "Baixar ZIP dos lotes",
      exact: true,
    }),
  ).toBeDisabled()
  await expect(
    panel(page)
      .getByRole("table", { name: "Lotes preparados", exact: true })
      .getByRole("row"),
  ).toHaveCount(4)
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(audit.violations).toEqual([])
  const files = await downloadBatches(page)
  expect(files.map((file) => file.name)).toEqual([
    "loteflow-lote-00001.csv",
    "loteflow-lote-00002.csv",
    "loteflow-lote-00003.csv",
  ])
  for (const file of files)
    expect(file.rows[0]).toEqual(["'=SKU", "Extra", "Extra", ""])
  expect(files.map((file) => file.rows.length - 1)).toEqual([2, 2, 1])
  expect(files.flatMap((file) => file.rows.slice(1))).toEqual([
    ["001", "' =1+1", "A", ""],
    ["curta"],
    ["003", "<img src=https://invalid.example/x>", "B", "", "excedente"],
    ["", "", "", ""],
    ["005", "final", "Z", ""],
  ])
  expect(unexpected).toEqual([])
  expect(
    await page.evaluate(() => ({
      local: localStorage.length,
      session: sessionStorage.length,
    })),
  ).toEqual({ local: 0, session: 0 })
})

test("pagina manifesto de 205 lotes, confere último por teclado e cabe sem overflow", async ({
  page,
}) => {
  await upload(
    page,
    [
      "SKU;Extra",
      ...Array.from({ length: 205 }, (_, index) => `00${index};extra ${index}`),
    ].join("\n"),
  )
  await prepare(page, "1")
  const manifest = panel(page).getByRole("table", {
    name: "Lotes preparados",
    exact: true,
  })
  await expect(manifest.getByRole("row")).toHaveCount(101)
  await panel(page)
    .getByRole("navigation", {
      name: "Paginação dos lotes preparados",
      exact: true,
    })
    .getByRole("button", { name: "Última página", exact: true })
    .click()
  await expect(manifest.getByRole("row")).toHaveCount(6)
  await panel(page)
    .getByRole("button", { name: "Conferir lote 205", exact: true })
    .press("Enter")
  await expect(
    panel(page).getByRole("heading", {
      name: "Conferindo lote 205: registros 205 a 205",
      exact: true,
    }),
  ).toBeFocused()
  const preview = panel(page).getByRole("table", {
    name: "Conferência dos dados do lote 205",
    exact: true,
  })
  await expect(preview.getByRole("row")).toHaveCount(3)
  await expect(preview).toContainText('"00204"')
  await expect(preview.getByRole("row").nth(2)).toContainText("206")
  for (const width of [1440, 390, 195]) {
    await page.setViewportSize({ width, height: 900 })
    const picker = panel(page).getByRole("combobox", {
      name: "Coluna para conferir no CSV",
      exact: true,
    })
    await picker.click()
    const bounds = await page.getByRole("listbox").boundingBox()
    expect(bounds!.x).toBeGreaterThanOrEqual(0)
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width)
    await page.keyboard.press("Escape")
    await expect(picker).toBeFocused()
    const root = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }))
    expect(root.scroll).toBeLessThanOrEqual(root.client)
  }
  await panel(page)
    .getByRole("button", { name: "Descartar lotes preparados", exact: true })
    .click()
  await expect(
    panel(page).getByRole("button", {
      name: "Preparar lotes CSV",
      exact: true,
    }),
  ).toBeFocused()
})

test("valida quantidade, bloqueia zero registros e não gera lotes fictícios", async ({
  page,
}) => {
  await upload(page, "SKU\n001")
  const size = panel(page).getByRole("textbox", {
    name: "Registros de dados por lote",
    exact: true,
  })
  for (const value of ["", "0", "-1", "1.5", "1e3", "20001"]) {
    await size.fill(value)
    await expect(size).toHaveAttribute("aria-invalid", "true")
    await expect(
      panel(page).getByRole("button", {
        name: "Preparar lotes CSV",
        exact: true,
      }),
    ).toBeDisabled()
  }
  await size.fill("20000")
  await expect(size).toHaveAttribute("aria-invalid", "false")
  await prepare(page, "20000")
  expect(
    (await downloadBatches(page)).map((file) => file.rows.length - 1),
  ).toEqual([1])
  await upload(page, "SKU")
  await expect(panel(page)).toContainText(
    "Não há registros atuais para dividir",
  )
  await expect(
    panel(page).getByRole("button", {
      name: "Preparar lotes CSV",
      exact: true,
    }),
  ).toBeDisabled()
})

test("divide cópia editada/removida, mantém origem e invalida ao restaurar", async ({
  page,
}) => {
  await upload(
    page,
    "SKU;Descrição;Extra\n001; A ;intacto\n;;\n003; B ;extra\n004;C;final",
  )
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
  await prepare(page, "1")
  const files = await downloadBatches(page)
  expect(files.flatMap((file) => file.rows.slice(1))).toEqual([
    ["001", "A", "intacto"],
    ["003", "Manual", "extra"],
    ["004", "C", "final"],
  ])
  await page
    .getByRole("textbox", { name: "Registro 2, Descrição", exact: true })
    .fill("novo")
  await expect(panel(page).getByRole("table")).toHaveCount(0)
  await prepare(page)
  await expect(panel(page).getByRole("checkbox")).not.toBeChecked()
  await page
    .getByRole("button", { name: "Restaurar todas as alterações", exact: true })
    .click()
  await expect(panel(page).getByRole("table")).toHaveCount(0)
})

test("cancela Worker, invalida ao mudar tamanho/revisão e recupera falha", async ({
  page,
}) => {
  await upload(page, "SKU\n001\n002\n003")
  const size = panel(page).getByRole("textbox", {
    name: "Registros de dados por lote",
    exact: true,
  })
  let release!: () => void
  const blocked = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route("**/*.js*", async (route) => {
    await blocked
    await route.continue()
  })
  await panel(page)
    .getByRole("button", { name: "Preparar lotes CSV", exact: true })
    .click()
  await expect(
    panel(page).getByRole("button", {
      name: "Cancelar preparação dos lotes",
      exact: true,
    }),
  ).toBeVisible()
  await size.fill("1")
  release()
  await page.unrouteAll({ behavior: "wait" })
  await expect(panel(page).getByRole("table")).toHaveCount(0)
  await prepare(page, "1")
  await size.fill("2")
  await expect(panel(page).getByRole("checkbox")).toHaveCount(0)
  await page.route("**/*.js*", (route) => route.abort())
  await panel(page)
    .getByRole("button", { name: "Preparar lotes CSV", exact: true })
    .click()
  await expect(panel(page).getByRole("alert")).toContainText(
    "Não foi possível preparar os lotes",
  )
  await page.unrouteAll()
  await prepare(page)
  await mapField(page, "SKU", "Coluna 1: SKU")
  await expect(panel(page).getByRole("table")).toHaveCount(0)
  await prepare(page)
  await page.evaluate(() => {
    const create = URL.createObjectURL
    URL.createObjectURL = () => {
      URL.createObjectURL = create
      throw new Error("Falha fictícia")
    }
  })
  await panel(page).getByRole("checkbox").check()
  await panel(page)
    .getByRole("button", { name: "Baixar ZIP dos lotes", exact: true })
    .click()
  await expect(panel(page).getByRole("alert")).toContainText(
    "Não foi possível iniciar o download do ZIP",
  )
  expect(await downloadBatches(page)).toHaveLength(2)
  await page
    .getByRole("button", { name: "Limpar arquivo", exact: true })
    .click()
  await expect(panel(page)).toHaveCount(0)
})

test("divide somente aba XLSX aberta e reinicia na troca de aba", async ({
  page,
}) => {
  const workbook = utils.book_new()
  utils.book_append_sheet(
    workbook,
    utils.aoa_to_sheet([
      ["SKU", "Extra"],
      ["001", "A"],
      ["002", "B"],
      ["003", "C"],
    ]),
    "Primeira",
  )
  utils.book_append_sheet(
    workbook,
    utils.aoa_to_sheet([["SKU"], ["009"]]),
    "Segunda",
  )
  await page.goto("/#importar-csv")
  await page.getByLabel("Arquivo CSV ou XLSX", { exact: true }).setInputFiles({
    name: "lotes.xlsx",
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
  expect(
    (await downloadBatches(page)).flatMap((file) => file.rows.slice(1)),
  ).toEqual([
    ["001", "A"],
    ["002", "B"],
    ["003", "C"],
  ])
  await sheet.click()
  await page.getByRole("option", { name: "Segunda", exact: true }).click()
  await page.getByRole("button", { name: "Abrir aba", exact: true }).click()
  await expect(panel(page).getByRole("table")).toHaveCount(0)
  await prepare(page)
  expect((await downloadBatches(page))[0].rows).toEqual([["SKU"], ["009"]])
})
