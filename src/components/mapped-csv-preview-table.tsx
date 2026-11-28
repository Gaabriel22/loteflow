"use client"

import { useState } from "react"
import { CsvPagination } from "./csv-pagination"
import { getPageWindow } from "@/domain/pagination"
import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table"
import type { MappedCsvPreview } from "@/domain/product-mapping/csv-column-mapping"
import type { CsvCellEdits } from "@/domain/product-mapping/csv-cell-edits"

export function MappedCsvPreviewTable({
  preview,
  edits,
  isEditing,
  onEdit,
  onRestore,
  rowIndexes,
}: {
  preview: MappedCsvPreview
  edits: CsvCellEdits
  isEditing: boolean
  onEdit: (rowIndex: number, columnIndex: number, value: string) => void
  onRestore: (rowIndex: number, columnIndex: number) => void
  rowIndexes: readonly number[]
}) {
  const [page, setPage] = useState(0)
  const { offset, end } = getPageWindow(preview.rows.length, page)
  return (
    <div className="mt-6 min-w-0">
      <div className="mb-3">
        <h4
          className="text-sm font-semibold text-foreground"
          id="csv-mapped-preview-title"
        >
          Prévia organizada
        </h4>
        <p className="mt-1 text-sm text-muted-foreground">
          Valores da cópia de trabalho. O arquivo e a prévia original permanecem
          intactos.
        </p>
      </div>
      <Table
        aria-labelledby="csv-mapped-preview-title"
        className="min-w-160 border-collapse text-left text-sm"
        containerAriaLabel="Prévia mapeada. Role na horizontal para consultar todas as colunas."
        containerClassName="rounded-lg border border-border"
      >
        <TableCaption className="sr-only">
          Prévia organizada de valores do arquivo, exibidos como texto.
        </TableCaption>
        <TableHeader className="bg-muted/70 text-xs text-muted-foreground">
          <TableRow>
            <TableHead className="px-4 py-3" scope="col">
              Registro
            </TableHead>
            {preview.fields.map((field) => (
              <TableHead className="px-4 py-3" key={field.key} scope="col">
                {field.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-border">
          {preview.rows.slice(offset, end).map((row, pageIndex) => {
            const rowIndex = offset + pageIndex
            return (
              <TableRow className="align-top" key={rowIndex}>
                <TableHead
                  className="px-4 py-3 font-medium tabular-nums text-foreground"
                  scope="row"
                >
                  {rowIndex + 1}
                </TableHead>
                {row.map((value, columnIndex) => {
                  const field = preview.fields[columnIndex]
                  const sourceColumn = field?.columnIndex
                  const isCellEdited =
                    sourceColumn !== undefined &&
                    edits[rowIndexes[rowIndex]]?.[sourceColumn] !== undefined
                  const inputId = `csv-cell-${rowIndex}-${field?.key}`

                  return (
                    <TableCell
                      className="max-w-72 px-4 py-3 whitespace-pre-wrap text-foreground"
                      key={`${field?.key}-${rowIndex}`}
                    >
                      {isEditing && field && sourceColumn !== undefined ? (
                        <div className="grid min-w-40 gap-2">
                          <Input
                            aria-label={`Registro ${rowIndex + 1}, ${field.label}`}
                            aria-describedby="csv-edit-help"
                            className="min-w-40"
                            id={inputId}
                            onChange={(event) =>
                              onEdit(
                                rowIndex,
                                sourceColumn,
                                event.currentTarget.value,
                              )
                            }
                            type="text"
                            value={value}
                          />
                          {isCellEdited && (
                            <Button
                              aria-label={`Restaurar valor original do registro ${rowIndex + 1}, campo ${field.label}`}
                              className="justify-self-start"
                              onClick={() => onRestore(rowIndex, sourceColumn)}
                              size="xs"
                              type="button"
                              variant="outline"
                            >
                              Restaurar
                            </Button>
                          )}
                        </div>
                      ) : (
                        <span className="grid justify-items-start gap-2">
                          {value}
                          {isCellEdited && (
                            <>
                              <Badge variant="secondary">Editado</Badge>
                              <Button
                                aria-label={`Restaurar valor original do registro ${rowIndex + 1}, campo ${field?.label}`}
                                onClick={() =>
                                  onRestore(rowIndex, sourceColumn!)
                                }
                                size="xs"
                                type="button"
                                variant="outline"
                              >
                                Restaurar
                              </Button>
                            </>
                          )}
                        </span>
                      )}
                    </TableCell>
                  )
                })}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      <CsvPagination
        label="Paginação dos campos mapeados"
        totalCount={preview.rows.length}
        page={page}
        onPageChange={setPage}
      />
    </div>
  )
}
