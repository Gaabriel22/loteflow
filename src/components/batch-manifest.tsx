import { useState } from "react"
import type { CsvBatchEntry } from "@/lib/export/csv-batches"
import { getPageWindow } from "@/domain/pagination"
import { CsvPagination } from "./csv-pagination"
import { Button } from "./ui/button"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table"

export function BatchManifest({
  batches,
  selected,
  onSelect,
}: {
  batches: readonly CsvBatchEntry[]
  selected: number
  onSelect: (index: number) => void
}) {
  const [page, setPage] = useState(0)
  const { offset, end } = getPageWindow(batches.length, page)
  const format = new Intl.NumberFormat("pt-BR")
  return (
    <div className="grid min-w-0 gap-3">
      <Table
        aria-label="Lotes preparados"
        containerAriaLabel="Faixas e tamanhos dos lotes. Role para conferir todas as colunas."
        containerClassName="rounded-lg border border-border"
      >
        <TableCaption>
          Faixas da cópia atual. Cada CSV inclui cabeçalho, que não conta como
          registro de dados.
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Arquivo</TableHead>
            <TableHead scope="col">Registros da cópia</TableHead>
            <TableHead scope="col">Quantidade</TableHead>
            <TableHead scope="col">Bytes</TableHead>
            <TableHead scope="col">Células protegidas</TableHead>
            <TableHead scope="col">Conferência</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {batches.slice(offset, end).map((batch, index) => {
            const batchIndex = offset + index
            return (
              <TableRow
                key={batch.filename}
                aria-current={selected === batchIndex ? "true" : undefined}
              >
                <TableHead
                  scope="row"
                  className="max-w-64 whitespace-normal wrap-anywhere"
                >
                  {batch.filename}
                </TableHead>
                <TableCell>
                  {format.format(batch.start + 1)} a {format.format(batch.end)}
                </TableCell>
                <TableCell>{format.format(batch.recordCount)}</TableCell>
                <TableCell>{format.format(batch.byteCount)}</TableCell>
                <TableCell>{format.format(batch.protectedCellCount)}</TableCell>
                <TableCell>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onSelect(batchIndex)}
                  >
                    Conferir lote {batchIndex + 1}
                  </Button>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      <CsvPagination
        label="Paginação dos lotes preparados"
        totalCount={batches.length}
        page={page}
        onPageChange={setPage}
      />
    </div>
  )
}
