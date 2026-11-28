import { useId, useMemo, useState } from "react"
import type { BatchRange } from "@/domain/export/batch-ranges"
import {
  getDataExportRow,
  getDataExportRowIndexes,
  protectExportCell,
  type DataExportInput,
} from "@/domain/export/data-export"
import { getPageWindow } from "@/domain/pagination"
import { CsvPagination } from "./csv-pagination"
import { Field, FieldLabel } from "./ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table"

function showCell(value: string | undefined) {
  return value === undefined ? "Célula ausente" : JSON.stringify(value)
}

export function DataExportPreview({
  input,
  columnCount,
  batch,
}: {
  input: DataExportInput
  columnCount: number
  batch?: { range: BatchRange; number: number }
}) {
  const columnId = useId()
  const [column, setColumn] = useState(0)
  const [page, setPage] = useState(0)
  const indexes = useMemo(() => {
    const all = getDataExportRowIndexes(input)
    return batch ? all.slice(batch.range.start, batch.range.end) : all
  }, [input, batch])
  const { offset, end } = getPageWindow(indexes.length, page)
  const columnLabel = (index: number) =>
    `Coluna ${index + 1}: ${input.document.headers[index] || "Sem cabeçalho"}`
  const header = input.document.headers[column]
  return (
    <div className="grid min-w-0 gap-3">
      <Field>
        <FieldLabel htmlFor={columnId}>Coluna para conferir no CSV</FieldLabel>
        <Select
          value={String(column)}
          onValueChange={(value) => {
            if (value !== null) setColumn(Number(value))
          }}
        >
          <SelectTrigger id={columnId} className="w-full">
            <SelectValue>{(value) => columnLabel(Number(value))}</SelectValue>
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectGroup>
              {Array.from({ length: columnCount }, (_, index) => (
                <SelectItem key={index} value={String(index)}>
                  {columnLabel(index)}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
      <Table
        aria-label={
          batch
            ? `Conferência dos dados do lote ${batch.number}`
            : "Conferência dos dados para exportação"
        }
        containerAriaLabel={
          batch
            ? `Original, cópia e CSV do lote ${batch.number}. Role para conferir todas as colunas.`
            : "Original, cópia e CSV. Role para conferir todas as colunas."
        }
        containerClassName="rounded-lg border border-border"
      >
        <TableCaption>
          Confira qualquer coluna e página. Aspas e escapes tornam espaços e
          quebras de linha identificáveis. Célula ausente não cria coluna na
          saída.
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Registro da cópia</TableHead>
            <TableHead scope="col">Linha de origem</TableHead>
            <TableHead scope="col">Original</TableHead>
            <TableHead scope="col">Cópia atual</TableHead>
            <TableHead scope="col">CSV protegido</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableHead scope="row">Cabeçalho</TableHead>
            <TableCell>1</TableCell>
            <TableCell className="max-w-64 whitespace-pre-wrap wrap-anywhere">
              {showCell(header)}
            </TableCell>
            <TableCell className="max-w-64 whitespace-pre-wrap wrap-anywhere">
              {showCell(header)}
            </TableCell>
            <TableCell className="max-w-64 whitespace-pre-wrap wrap-anywhere">
              {showCell(
                header === undefined ? undefined : protectExportCell(header),
              )}
            </TableCell>
          </TableRow>
          {indexes.slice(offset, end).map((originalIndex, index) => {
            const before = input.document.rows[originalIndex][column]
            const current = getDataExportRow(input, originalIndex)[column]
            return (
              <TableRow key={originalIndex}>
                <TableHead scope="row">
                  {(batch?.range.start ?? 0) + offset + index + 1}
                </TableHead>
                <TableCell>
                  {input.document.sourceLines?.[originalIndex] ??
                    "Não disponível"}
                </TableCell>
                <TableCell className="max-w-64 whitespace-pre-wrap wrap-anywhere">
                  {showCell(before)}
                </TableCell>
                <TableCell className="max-w-64 whitespace-pre-wrap wrap-anywhere">
                  {showCell(current)}
                </TableCell>
                <TableCell className="max-w-64 whitespace-pre-wrap wrap-anywhere">
                  {showCell(
                    current === undefined
                      ? undefined
                      : protectExportCell(current),
                  )}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      <CsvPagination
        label={
          batch
            ? `Paginação da conferência do lote ${batch.number}`
            : "Paginação da conferência do CSV"
        }
        totalCount={indexes.length}
        page={page}
        onPageChange={setPage}
      />
    </div>
  )
}
