"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { parseBatchSize } from "@/domain/export/batch-ranges"
import {
  getDataExportRowIndexes,
  type DataExportInput,
} from "@/domain/export/data-export"
import type { WorkingCopy } from "@/domain/corrections/working-copy"
import type { CsvBatchArchive } from "@/lib/export/csv-batches"
import { prepareCsvBatchesInWorker } from "@/lib/export/csv-batches-worker"
import { downloadBlob } from "@/lib/export/download-blob"
import { BatchManifest } from "./batch-manifest"
import { DataExportPreview } from "./data-export-preview"
import { Alert, AlertDescription, AlertTitle } from "./ui/alert"
import { Button } from "./ui/button"
import { Checkbox } from "./ui/checkbox"
import { Field, FieldDescription, FieldLabel } from "./ui/field"
import { Input } from "./ui/input"

export function CsvBatchExportPanel({
  document,
  copy,
}: {
  document: DataExportInput["document"]
  copy: WorkingCopy
}) {
  const input = useMemo(() => ({ document, copy }), [document, copy])
  const recordCount = useMemo(
    () => getDataExportRowIndexes(input).length,
    [input],
  )
  const [sizeDraft, setSizeDraft] = useState("1000")
  const [archive, setArchive] = useState<CsvBatchArchive | null>(null)
  const [selected, setSelected] = useState(0)
  const [authorized, setAuthorized] = useState(false)
  const [isPreparing, setIsPreparing] = useState(false)
  const [error, setError] = useState("")
  const [downloadRequested, setDownloadRequested] = useState(false)
  const generation = useRef<AbortController | null>(null)
  const prepareButton = useRef<HTMLButtonElement>(null)
  const previewTitle = useRef<HTMLHeadingElement>(null)
  const batchSize = parseBatchSize(sizeDraft)
  const batchCount = batchSize === null ? 0 : Math.ceil(recordCount / batchSize)
  const format = new Intl.NumberFormat("pt-BR")

  useEffect(
    () => () => {
      generation.current?.abort()
      generation.current = null
    },
    [],
  )

  function discard() {
    generation.current?.abort()
    generation.current = null
    setArchive(null)
    setIsPreparing(false)
    setAuthorized(false)
    setError("")
    setDownloadRequested(false)
  }
  function cancel() {
    discard()
    requestAnimationFrame(() => prepareButton.current?.focus())
  }
  function changeSize(value: string) {
    discard()
    setSizeDraft(value)
  }
  function selectBatch(index: number) {
    setSelected(index)
    requestAnimationFrame(() => previewTitle.current?.focus())
  }
  async function prepare() {
    if (batchSize === null || recordCount === 0) return
    discard()
    setSelected(0)
    const controller = new AbortController()
    generation.current = controller
    setIsPreparing(true)
    try {
      const result = await prepareCsvBatchesInWorker(
        { ...input, batchSize },
        controller.signal,
      )
      if (generation.current === controller) setArchive(result)
    } catch {
      if (generation.current === controller)
        setError(
          "Não foi possível preparar os lotes. A soma dos CSVs e o ZIP têm limite de 64 MiB cada. Tente novamente, aumente os registros por lote ou use um arquivo menor.",
        )
    } finally {
      if (generation.current === controller) {
        generation.current = null
        setIsPreparing(false)
      }
    }
  }
  function download() {
    if (!archive || !authorized) return
    setError("")
    setDownloadRequested(false)
    try {
      downloadBlob(
        new Blob([archive.bytes], { type: "application/zip" }),
        "loteflow-lotes.zip",
      )
      setDownloadRequested(true)
    } catch {
      setError(
        "Não foi possível iniciar o download do ZIP. Tente baixar novamente.",
      )
    }
  }

  return (
    <section
      className="mt-6 grid min-w-0 gap-4 border-t border-border/70 pt-5"
      aria-labelledby="csv-batch-export-title"
    >
      <h3 id="csv-batch-export-title" className="text-base font-semibold">
        Dividir dados em lotes
      </h3>
      <p className="text-sm leading-6 text-muted-foreground">
        Divida todos os registros atuais em CSVs menores, reunidos em um ZIP.
        Cada CSV repete o cabeçalho. Edições e remoções confirmadas são
        incluídas; página, filtros e mapeamento não limitam os dados. Para XLSX,
        somente os valores da aba aberta entram na divisão.
      </p>
      <Field className="min-w-0" data-invalid={batchSize === null}>
        <FieldLabel htmlFor="batch-size">
          Registros de dados por lote
        </FieldLabel>
        <FieldDescription id="batch-size-help">
          Informe um inteiro de 1 a 20.000, sem contar o cabeçalho. A sugestão
          de 1.000 é editável e não garante aceitação pelo ERP.
        </FieldDescription>
        <Input
          id="batch-size"
          type="text"
          inputMode="numeric"
          maxLength={5}
          className="w-full sm:max-w-64"
          value={sizeDraft}
          aria-invalid={batchSize === null}
          aria-describedby={
            batchSize === null
              ? "batch-size-help batch-size-error"
              : "batch-size-help"
          }
          onChange={(event) => changeSize(event.currentTarget.value)}
        />
        {batchSize === null && (
          <p
            id="batch-size-error"
            role="alert"
            className="text-sm text-destructive"
          >
            Informe um inteiro de 1 a 20.000, usando somente dígitos.
          </p>
        )}
      </Field>
      <p
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="text-sm text-muted-foreground"
      >
        {isPreparing
          ? "Preparando todos os lotes da cópia de trabalho…"
          : archive
            ? `Lotes preparados: ${format.format(archive.batches.length)}. Registros atuais: ${format.format(archive.recordCount)} de ${format.format(document.rows.length)} originais. Registros removidos: ${format.format(document.rows.length - archive.recordCount)}. Células protegidas somadas nos CSVs: ${format.format(archive.protectedCellCount)}. ZIP: ${format.format(archive.byteCount)} bytes.`
            : `Registros atuais: ${format.format(recordCount)}. Lotes previstos: ${format.format(batchCount)}. Prepare para conferir antes de baixar.`}
      </p>
      {recordCount === 0 && (
        <p className="text-sm text-muted-foreground">
          Não há registros atuais para dividir. Para baixar somente o cabeçalho,
          use a exportação CSV dos dados.
        </p>
      )}
      <Button
        ref={prepareButton}
        type="button"
        variant="outline"
        focusableWhenDisabled
        disabled={batchSize === null || recordCount === 0 || isPreparing}
        aria-busy={isPreparing}
        className="h-auto min-h-11 max-w-full justify-self-start whitespace-normal"
        onClick={prepare}
      >
        Preparar lotes CSV
      </Button>
      {isPreparing && (
        <Button
          type="button"
          variant="outline"
          className="justify-self-start"
          onClick={cancel}
        >
          Cancelar preparação dos lotes
        </Button>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {archive && (
        <>
          <Alert role="note">
            <AlertTitle>Confira os CSVs antes de baixar</AlertTitle>
            <AlertDescription>
              <p>
                O ZIP contém somente CSVs numerados, em UTF-8/BOM, ponto e
                vírgula, CRLF e células entre aspas. O último lote pode ter
                menos registros. Colunas não mapeadas e linhas irregulares são
                preservadas.
              </p>
              <p>
                Sinais de fórmula ASCII/fullwidth, inclusive após
                espaços/controles, e controles iniciais recebem apóstrofo
                somente nos CSVs. Isso pode afetar códigos e números negativos
                no destino. Cada cabeçalho repetido no ZIP conta novamente no
                total de proteção.
              </p>
              <p>
                A cópia permanece intacta. Não há proteção universal entre
                programas ou ao salvar e reabrir CSV. Confira zeros e valores no
                destino; a divisão não garante aceitação por ERP.
              </p>
            </AlertDescription>
          </Alert>
          <BatchManifest
            batches={archive.batches}
            selected={selected}
            onSelect={selectBatch}
          />
          <h4
            ref={previewTitle}
            tabIndex={-1}
            className="text-sm font-semibold"
          >
            Conferindo lote {selected + 1}: registros{" "}
            {format.format(archive.batches[selected].start + 1)} a{" "}
            {format.format(archive.batches[selected].end)}
          </h4>
          <DataExportPreview
            key={selected}
            input={input}
            columnCount={archive.columnCount}
            batch={{ range: archive.batches[selected], number: selected + 1 }}
          />
          <Field orientation="horizontal">
            <Checkbox
              id="authorize-batch-export"
              checked={authorized}
              onCheckedChange={setAuthorized}
            />
            <FieldLabel htmlFor="authorize-batch-export">
              Conferi os lotes e autorizo a proteção com apóstrofo nos CSVs
            </FieldLabel>
          </Field>
          <div className="flex min-w-0 flex-wrap gap-2">
            <Button
              type="button"
              disabled={!authorized}
              onClick={download}
              className="h-auto min-h-11 max-w-full whitespace-normal"
            >
              Baixar ZIP dos lotes
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={cancel}
              className="h-auto min-h-11 max-w-full whitespace-normal"
            >
              Descartar lotes preparados
            </Button>
          </div>
          {downloadRequested && (
            <p
              role="status"
              aria-live="polite"
              className="text-sm text-muted-foreground"
            >
              Download do ZIP solicitado ao navegador. Confira o arquivo na
              pasta de downloads.
            </p>
          )}
        </>
      )}
    </section>
  )
}
