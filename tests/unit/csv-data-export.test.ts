import { describe, expect, it } from "vitest"
import { parse } from "papaparse"
import { createCsvDataExport } from "../../src/lib/export/csv-data"
import {
  getDataExportRow,
  protectExportCell,
  type DataExportInput,
} from "../../src/domain/export/data-export"

function input(): DataExportInput {
  return {
    document: {
      headers: ["SKU", "SKU", ""],
      rows: [
        ["001", 'Olá; "mundo"\nA', " extra "],
        ["short"],
        ["A", "B", "C", "excedente"],
        ["", "", ""],
      ],
    },
    copy: { edits: {}, removedRows: [] },
  }
}
function readCsv(csv: string) {
  return parse<string[]>(csv, { delimiter: ";", dynamicTyping: false }).data
}

describe("dados completos em CSV", () => {
  it("roundtrip mantém cabeçalho repetido/vazio, ragged rows, extras e textos", () => {
    const source = input()
    const original = structuredClone(source)
    const result = createCsvDataExport(source)
    expect(result.csv.startsWith("\uFEFF")).toBe(true)
    expect(result.columnCount).toBe(4)
    expect(readCsv(result.csv)).toEqual([
      source.document.headers,
      ...source.document.rows,
    ])
    expect(source).toEqual(original)
  })
  it("exporta edições e removidos confirmados sem completar demais células", () => {
    const source = input()
    source.copy = {
      edits: { 1: { 0: "edited" }, 2: { 3: "extra alterada" } },
      removedRows: [0],
    }
    expect(readCsv(createCsvDataExport(source).csv)).toEqual([
      source.document.headers,
      ["edited"],
      ["A", "B", "C", "extra alterada"],
      ["", "", ""],
    ])
    source.copy.edits = { 1: { 2: "novo" } }
    expect(getDataExportRow(source, 1)).toEqual(["short", "", "novo"])
  })
  it("mantém precisão, zeros, espaços e vazios inclusive no final", () => {
    const source = input()
    source.document.rows = [
      ["0000001234567890123456789", "0012,50000", ""],
      [""],
      ["", "", ""],
    ]
    expect(readCsv(createCsvDataExport(source).csv)).toEqual([
      source.document.headers,
      ...source.document.rows,
    ])
  })
  it("cabeçalho isolado é exportável inclusive após remover tudo", () => {
    const source = input()
    source.copy.removedRows = [0, 1, 2, 3]
    const result = createCsvDataExport(source)
    expect(result.recordCount).toBe(0)
    expect(readCsv(result.csv)).toEqual([source.document.headers])
  })
  it("conta proteção de cabeçalho/dados sem mudar original", () => {
    const source = input()
    source.document.headers = ["=HEAD"]
    source.document.rows = [[" +CMD", "-12", "\tfoo", "＝1+1"]]
    const before = structuredClone(source)
    const result = createCsvDataExport(source)
    expect(result.protectedCellCount).toBe(5)
    expect(readCsv(result.csv)).toEqual([
      ["'=HEAD"],
      ["' +CMD", "'-12", "'\tfoo", "'＝1+1"],
    ])
    expect(source).toEqual(before)
  })
  it("recusa saída acima do limite de bytes e permite valor exato", () => {
    const source = input()
    const full = createCsvDataExport(source)
    expect(() => createCsvDataExport(source, full.byteCount - 1)).toThrow(
      RangeError,
    )
    expect(createCsvDataExport(source, full.byteCount).csv).toBe(full.csv)
  })
  it("inclui todos os 20.000 registros", () => {
    const source = input()
    source.document.rows = Array.from({ length: 20_000 }, (_, index) => [
      `00${index}`,
    ])
    const result = createCsvDataExport(source)
    expect(result.recordCount).toBe(20_000)
    expect(readCsv(result.csv).at(-1)).toEqual(["0019999"])
  })
})

describe("proteção textual de saída", () => {
  it.each([
    "=1",
    "+1",
    "-1",
    "@x",
    "\ttext",
    "\rtext",
    "\ntext",
    "\0text",
    " \u0001=1",
    " ＝1",
    "＋1",
    "－1",
    "＠x",
  ])("protege %j", (value) => {
    expect(protectExportCell(value)).toBe(`'${value}`)
  })
  it.each(["001", "123,45", "texto;=1", 'a";=1', "'already", " ", ""])(
    "preserva texto comum %j",
    (value) => {
      expect(protectExportCell(value)).toBe(value)
    },
  )
})
