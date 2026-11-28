import { zipSync } from "fflate"
import {
  getBatchRanges,
  type BatchRange,
} from "../../domain/export/batch-ranges"
import {
  getDataExportRow,
  getDataExportRowIndexes,
  type DataExportInput,
} from "../../domain/export/data-export"
import { MAX_DATA_EXPORT_BYTES, serializeCsvData } from "./csv-data"

export type CsvBatchInput = DataExportInput & { batchSize: number }
export type CsvBatchEntry = BatchRange & {
  filename: string
  recordCount: number
  byteCount: number
  protectedCellCount: number
}
export type CsvBatchArchive = {
  bytes: Uint8Array<ArrayBuffer>
  batches: CsvBatchEntry[]
  recordCount: number
  columnCount: number
  protectedCellCount: number
  csvByteCount: number
  byteCount: number
}

export function createCsvBatchArchive(
  input: CsvBatchInput,
  maxBytes = MAX_DATA_EXPORT_BYTES,
): CsvBatchArchive {
  const indexes = getDataExportRowIndexes(input)
  const ranges = getBatchRanges(indexes.length, input.batchSize)
  if (ranges.length === 0)
    throw new RangeError("Não há registros para dividir.")
  const files: Record<string, Uint8Array> = {}
  const batches: CsvBatchEntry[] = []
  let csvByteCount = 0
  let protectedCellCount = 0
  let columnCount = input.document.headers.length
  for (const [index, range] of ranges.entries()) {
    const rows = indexes
      .slice(range.start, range.end)
      .map((source) => getDataExportRow(input, source))
    const csv = serializeCsvData(
      { headers: input.document.headers, rows },
      maxBytes - csvByteCount,
    )
    const filename = `loteflow-lote-${String(index + 1).padStart(5, "0")}.csv`
    files[filename] = new TextEncoder().encode(csv.csv)
    batches.push({
      ...range,
      filename,
      recordCount: csv.recordCount,
      byteCount: csv.byteCount,
      protectedCellCount: csv.protectedCellCount,
    })
    csvByteCount += csv.byteCount
    protectedCellCount += csv.protectedCellCount
    columnCount = Math.max(columnCount, csv.columnCount)
  }
  const bytes = zipSync(files, {
    level: 0,
    mtime: new Date(1980, 0, 1),
  }) as Uint8Array<ArrayBuffer>
  if (bytes.byteLength > maxBytes)
    throw new RangeError("O ZIP excede o limite de saída.")
  return {
    bytes,
    batches,
    recordCount: indexes.length,
    columnCount,
    protectedCellCount,
    csvByteCount,
    byteCount: bytes.byteLength,
  }
}
