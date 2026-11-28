import { unparse } from "papaparse"
import {
  getDataExportRow,
  getDataExportRowIndexes,
  protectExportCell,
  type DataExportInput,
} from "../../domain/export/data-export"

export const MAX_DATA_EXPORT_BYTES = 64 * 1024 * 1024

export type CsvDataExport = {
  csv: string
  protectedCellCount: number
  recordCount: number
  columnCount: number
  byteCount: number
}

export function createCsvDataExport(
  input: DataExportInput,
  maxBytes = MAX_DATA_EXPORT_BYTES,
): CsvDataExport {
  let protectedCellCount = 0
  let columnCount = input.document.headers.length
  function protectRow(row: readonly string[]) {
    columnCount = Math.max(columnCount, row.length)
    return row.map((value) => {
      const protectedValue = protectExportCell(value)
      if (protectedValue !== value) protectedCellCount++
      return protectedValue
    })
  }
  const indexes = getDataExportRowIndexes(input)
  const rows = [
    protectRow(input.document.headers),
    ...indexes.map((index) => protectRow(getDataExportRow(input, index))),
  ]
  const csv = `\uFEFF${unparse(rows, { delimiter: ";", newline: "\r\n", quotes: true, skipEmptyLines: false })}`
  const byteCount = new TextEncoder().encode(csv).byteLength
  if (byteCount > maxBytes)
    throw new RangeError("O CSV excede o limite de saída.")
  return {
    csv,
    protectedCellCount,
    recordCount: indexes.length,
    columnCount,
    byteCount,
  }
}
