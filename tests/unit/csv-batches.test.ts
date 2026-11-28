import { describe, expect, it } from "vitest"
import { parse } from "papaparse"
import { unzipSync, strFromU8 } from "fflate"
import {
  getBatchRanges,
  parseBatchSize,
} from "../../src/domain/export/batch-ranges"
import {
  createCsvBatchArchive,
  type CsvBatchInput,
} from "../../src/lib/export/csv-batches"
import { createCsvDataExport } from "../../src/lib/export/csv-data"

function input(): CsvBatchInput {
  return {
    document: {
      headers: ["=SKU", "Extra", ""],
      rows: [
        ["001", " =1+1", ""],
        ["curta"],
        ["003", 'Aspas " e ;\nlinha', "", "excedente"],
        ["", "", ""],
        ["005", "final", ""],
      ],
    },
    copy: { edits: {}, removedRows: [] },
    batchSize: 2,
  }
}
const read = (bytes: Uint8Array) =>
  parse<string[]>(strFromU8(bytes), { delimiter: ";", dynamicTyping: false })
    .data

describe("quantidade e faixas", () => {
  it.each([
    "",
    "0",
    "-1",
    "1.5",
    "1,5",
    "1e3",
    "20001",
    " 2",
    "+2",
    "Infinity",
  ])("rejeita %j", (value) => expect(parseBatchSize(value)).toBeNull())
  it.each([
    ["1", 1],
    ["1000", 1000],
    ["20000", 20000],
    ["00001", 1],
  ])("aceita %s", (value, count) =>
    expect(parseBatchSize(value as string)).toBe(count),
  )
  it("mantém faixas contíguas inclusive resto e quantidade acima do total", () => {
    expect(getBatchRanges(5, 2)).toEqual([
      { start: 0, end: 2 },
      { start: 2, end: 4 },
      { start: 4, end: 5 },
    ])
    expect(getBatchRanges(3, 1000)).toEqual([{ start: 0, end: 3 }])
    expect(getBatchRanges(0, 1)).toEqual([])
    expect(() => getBatchRanges(5, 0)).toThrow(RangeError)
    expect(() => getBatchRanges(20_001, 1)).toThrow(RangeError)
  })
})

describe("ZIP de CSVs", () => {
  it("reconstitui todos os dados em ordem com cabeçalho em cada lote e sem mutação", () => {
    const source = input()
    const before = structuredClone(source)
    const archive = createCsvBatchArchive(source)
    const files = unzipSync(archive.bytes)
    expect(Object.keys(files)).toEqual([
      "loteflow-lote-00001.csv",
      "loteflow-lote-00002.csv",
      "loteflow-lote-00003.csv",
    ])
    expect(archive.batches.map((batch) => batch.recordCount)).toEqual([2, 2, 1])
    const reconstructed = Object.values(files).flatMap((file) => {
      expect(file.slice(0, 3)).toEqual(new Uint8Array([239, 187, 191]))
      const rows = read(file)
      expect(rows[0]).toEqual(["'=SKU", "Extra", ""])
      return rows.slice(1)
    })
    expect(reconstructed).toEqual(
      parse<string[]>(createCsvDataExport(source).csv, {
        delimiter: ";",
      }).data.slice(1),
    )
    expect(archive.protectedCellCount).toBe(4)
    expect(archive.columnCount).toBe(4)
    expect(source).toEqual(before)
  })
  it("considera edições e removidos e não estende linhas curtas desnecessariamente", () => {
    const source = input()
    source.copy = {
      edits: { 1: { 0: "editada" }, 2: { 3: "extra alterada" } },
      removedRows: [0, 3],
    }
    const archive = createCsvBatchArchive(source)
    expect(archive.batches.map((batch) => batch.recordCount)).toEqual([2, 1])
    const rows = Object.values(unzipSync(archive.bytes)).flatMap((file) =>
      read(file).slice(1),
    )
    expect(rows).toEqual([
      ["editada"],
      ["003", 'Aspas " e ;\nlinha', "", "extra alterada"],
      ["005", "final", ""],
    ])
  })
  it("não gera ZIP sem registros e valida quantidade no limite do Worker", () => {
    const source = input()
    source.copy.removedRows = [0, 1, 2, 3, 4]
    expect(() => createCsvBatchArchive(source)).toThrow(RangeError)
    expect(() => createCsvBatchArchive({ ...input(), batchSize: 1.5 })).toThrow(
      RangeError,
    )
  })
  it("recusa soma dos CSVs/ZIP acima do teto e aceita limite exato", () => {
    const source = input()
    const archive = createCsvBatchArchive(source)
    expect(() =>
      createCsvBatchArchive(source, archive.csvByteCount - 1),
    ).toThrow(RangeError)
    expect(() => createCsvBatchArchive(source, archive.byteCount - 1)).toThrow(
      RangeError,
    )
    expect(createCsvBatchArchive(source, archive.byteCount).byteCount).toBe(
      archive.byteCount,
    )
  })
  it("suporta 20.000 lotes de um registro sem perda ou duplicação", () => {
    const source = input()
    source.document.rows = Array.from({ length: 20_000 }, (_, index) => [
      `00${index}`,
    ])
    source.batchSize = 1
    const archive = createCsvBatchArchive(source)
    expect(archive.batches).toHaveLength(20_000)
    const files = unzipSync(archive.bytes)
    const values = Object.values(files).flatMap((file) =>
      read(file)
        .slice(1)
        .map((row) => row[0]),
    )
    expect(values).toEqual(source.document.rows.map((row) => row[0]))
    expect(new Set(values).size).toBe(20_000)
  })
})
