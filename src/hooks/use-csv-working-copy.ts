"use client"

import { useCallback, useMemo, useRef, useState } from "react"
import {
  createWorkingCopy,
  projectWorkingCopy,
  type WorkingCopy,
} from "@/domain/corrections/working-copy"
import {
  countCsvCellEdits,
  updateCsvCellEdit,
} from "@/domain/product-mapping/csv-cell-edits"
import type { CsvPreview } from "@/lib/parsers/csv"

export function useCsvWorkingCopy(original: CsvPreview) {
  const [copy, setCopy] = useState(createWorkingCopy)
  const [undoCopy, setUndoCopy] = useState<WorkingCopy | null>(null)
  const [revision, setRevision] = useState(0)
  const [batchRevision, setBatchRevision] = useState(0)
  const [message, setMessage] = useState("")
  const statusRef = useRef<HTMLParagraphElement>(null)
  const attachStatus = useCallback((element: HTMLParagraphElement | null) => {
    statusRef.current = element
  }, [])
  const preview = useMemo(
    () => projectWorkingCopy(original, copy),
    [original, copy],
  )
  const editCount = countCsvCellEdits(copy.edits)

  function editCell(rowIndex: number, columnIndex: number, value: string) {
    const sourceRowIndex = preview.rowIndexes[rowIndex]
    setCopy((current) => ({
      ...current,
      edits: updateCsvCellEdit(
        current.edits,
        original.rows,
        original.columnCount,
        sourceRowIndex,
        columnIndex,
        value,
      ),
    }))
    setUndoCopy(null)
    setRevision((current) => current + 1)
    setMessage(
      undoCopy
        ? "Edição manual atualizada. Desfazer o último lote deixou de estar disponível."
        : "Edição manual atualizada.",
    )
  }
  function restoreCell(rowIndex: number, columnIndex: number) {
    const originalValue =
      original.rows[preview.rowIndexes[rowIndex]]?.[columnIndex] ?? ""
    editCell(rowIndex, columnIndex, originalValue)
  }
  function replaceCopy(next: WorkingCopy, nextMessage: string) {
    setCopy(next)
    setRevision((current) => current + 1)
    setMessage(nextMessage)
    requestAnimationFrame(() => statusRef.current?.focus())
  }
  function applyBatch(next: WorkingCopy) {
    setUndoCopy(copy)
    setBatchRevision((current) => current + 1)
    replaceCopy(next, "Correções aplicadas à cópia de trabalho.")
  }
  function undoBatch() {
    if (!undoCopy) return
    setBatchRevision((current) => current + 1)
    replaceCopy(
      undoCopy,
      "Último lote desfeito. Edições anteriores ao lote foram preservadas.",
    )
    setUndoCopy(null)
  }
  function restoreAll() {
    if (copy.removedRows.length > 0 || undoCopy !== null)
      setBatchRevision((current) => current + 1)
    replaceCopy(
      createWorkingCopy(),
      "Todas as alterações foram restauradas, inclusive registros removidos.",
    )
    setUndoCopy(null)
  }
  return {
    copy,
    preview,
    revision,
    batchRevision,
    message,
    attachStatus,
    editCount,
    canUndo: undoCopy !== null,
    editCell,
    restoreCell,
    applyBatch,
    undoBatch,
    restoreAll,
  }
}
