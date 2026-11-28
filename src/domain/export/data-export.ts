import type { WorkingCopy } from "../corrections/working-copy"

export type DataExportInput = {
  document: {
    headers: readonly string[]
    rows: readonly (readonly string[])[]
    sourceLines?: readonly number[]
  }
  copy: WorkingCopy
}

const formulaStart = /^(?:[\s\u0000-\u001f]*[=+\-@＝＋－＠]|[\u0000-\u001f])/u

export function protectExportCell(value: string): string {
  return formulaStart.test(value) ? `'${value}` : value
}

export function getDataExportRow(
  input: DataExportInput,
  rowIndex: number,
): string[] {
  const original = input.document.rows[rowIndex]
  const edits = input.copy.edits[rowIndex] ?? {}
  const editedColumns = Object.keys(edits).map(Number)
  const width = editedColumns.reduce(
    (length, column) => Math.max(length, column + 1),
    original.length,
  )
  return Array.from(
    { length: width },
    (_, column) => edits[column] ?? original[column] ?? "",
  )
}

export function getDataExportRowIndexes(input: DataExportInput): number[] {
  const removed = new Set(input.copy.removedRows)
  return input.document.rows.flatMap((_, index) =>
    removed.has(index) ? [] : [index],
  )
}
