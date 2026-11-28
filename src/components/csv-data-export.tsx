"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { WorkingCopy } from "@/domain/corrections/working-copy"
import type { DataExportInput } from "@/domain/export/data-export"
import type { CsvDataExport } from "@/lib/export/csv-data"
import { prepareCsvDataInWorker } from "@/lib/export/csv-data-worker"
import { downloadCsv } from "@/lib/export/download-csv"
import { DataExportPreview } from "./data-export-preview"
import { Alert, AlertTitle, AlertDescription } from "./ui/alert"
import { Button } from "./ui/button"
import { Checkbox } from "./ui/checkbox"
import { Field, FieldLabel } from "./ui/field"

export function CsvDataExportPanel({
  document,
  copy,
}: {
  document: DataExportInput["document"]
  copy: WorkingCopy
}) {
  const input = useMemo(() => ({ document, copy }), [document, copy])
  const [prepared, setPrepared] = useState<CsvDataExport | null>(null)
  const [authorized, setAuthorized] = useState(false)
  const [isPreparing, setIsPreparing] = useState(false)
  const [error, setError] = useState("")
  const [downloadRequested, setDownloadRequested] = useState(false)
  const generation = useRef<AbortController | null>(null)
  const prepareButton = useRef<HTMLButtonElement>(null)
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
    setPrepared(null)
    setIsPreparing(false)
    setAuthorized(false)
    setError("")
    setDownloadRequested(false)
  }
  function cancel() {
    discard()
    requestAnimationFrame(() => prepareButton.current?.focus())
  }
  async function prepare() {
    discard()
    const controller = new AbortController()
    generation.current = controller
    setIsPreparing(true)
    try {
      const result = await prepareCsvDataInWorker(input, controller.signal)
      if (generation.current === controller) setPrepared(result)
    } catch {
      if (generation.current === controller)
        setError(
          "Não foi possível preparar o CSV. O limite de saída é 64 MiB. Tente novamente ou use um arquivo menor; os dados permanecem intactos.",
        )
    } finally {
      if (generation.current === controller) {
        generation.current = null
        setIsPreparing(false)
      }
    }
  }
  function download() {
    if (!prepared || !authorized) return
    setError("")
    setDownloadRequested(false)
    try {
      downloadCsv(prepared.csv, "loteflow-dados.csv")
      setDownloadRequested(true)
    } catch {
      setError(
        "Não foi possível iniciar o download dos dados. Tente baixar novamente.",
      )
    }
  }

  return (
    <section
      className="mt-6 grid min-w-0 gap-4 border-t border-border/70 pt-5"
      aria-labelledby="csv-data-export-title"
    >
      <h3 id="csv-data-export-title" className="text-base font-semibold">
        Exportar dados da cópia de trabalho
      </h3>
      <p className="text-sm leading-6 text-muted-foreground">
        O CSV inclui todos os registros atuais e todas as colunas, inclusive não
        mapeadas, independentemente de página, filtros e apontamentos. Edições e
        remoções confirmadas entram na saída. Cabeçalhos repetidos, colunas
        extras e linhas irregulares permanecem. Não é o relatório de
        apontamentos nem um layout de ERP.
      </p>
      <p
        className="text-sm leading-6 text-muted-foreground"
        id="data-export-format"
      >
        Saída: loteflow-dados.csv, UTF-8 com BOM, ponto e vírgula, CRLF e
        células entre aspas. Para XLSX, inclui somente valores da aba aberta,
        sem estilos ou outras abas. A saída não repete os bytes ou delimitadores
        da entrada. Programas de planilha podem converter códigos e remover
        zeros ao abrir CSV.
      </p>
      <Button
        ref={prepareButton}
        type="button"
        variant="outline"
        className="h-auto min-h-11 max-w-full justify-self-start whitespace-normal"
        onClick={prepare}
        disabled={isPreparing}
        aria-busy={isPreparing}
        aria-describedby="data-export-format"
      >
        Preparar CSV dos dados
      </Button>
      <p
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="text-sm text-muted-foreground"
      >
        {isPreparing
          ? "Preparando todos os dados da cópia de trabalho…"
          : prepared
            ? `CSV preparado. Registros atuais: ${format.format(prepared.recordCount)} de ${format.format(document.rows.length)} originais. Registros removidos: ${format.format(document.rows.length - prepared.recordCount)}. Colunas: ${format.format(prepared.columnCount)}. Células protegidas, incluindo cabeçalho: ${format.format(prepared.protectedCellCount)}. Tamanho: ${format.format(prepared.byteCount)} bytes.`
            : "Prepare o CSV para conferir os valores antes de baixar."}
      </p>
      {isPreparing && (
        <Button
          type="button"
          variant="outline"
          className="justify-self-start"
          onClick={cancel}
        >
          Cancelar preparação dos dados
        </Button>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {prepared && (
        <>
          <Alert role="note">
            <AlertTitle>Confira a proteção antes de baixar</AlertTitle>
            <AlertDescription>
              <p>
                Cabeçalhos e células iniciados por =, +, -, @ e variantes de
                largura cheia, inclusive após espaços ou controles, recebem
                apóstrofo somente no CSV. Controles iniciais também recebem
                proteção. Isso pode alterar códigos e números negativos no
                destino.
              </p>
              <p>
                A cópia permanece intacta. Não há proteção universal para todos
                os programas ou para salvar e reabrir CSV. Confira os valores no
                destino; esta saída não garante aceitação por ERP.
              </p>
            </AlertDescription>
          </Alert>
          <DataExportPreview input={input} columnCount={prepared.columnCount} />
          {prepared.recordCount === 0 && (
            <p className="text-sm text-muted-foreground">
              Nenhum registro atual. O CSV conterá somente o cabeçalho.
            </p>
          )}
          <Field orientation="horizontal">
            <Checkbox
              id="authorize-data-export"
              checked={authorized}
              onCheckedChange={setAuthorized}
            />
            <FieldLabel htmlFor="authorize-data-export">
              Conferi a prévia e autorizo a proteção com apóstrofo no CSV
            </FieldLabel>
          </Field>
          <div className="flex min-w-0 flex-wrap gap-2">
            <Button
              type="button"
              className="h-auto min-h-11 max-w-full whitespace-normal"
              disabled={!authorized}
              onClick={download}
            >
              Baixar CSV dos dados
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-auto min-h-11 max-w-full whitespace-normal"
              onClick={cancel}
            >
              Descartar CSV preparado
            </Button>
          </div>
          {downloadRequested && (
            <p
              role="status"
              aria-live="polite"
              className="text-sm text-muted-foreground"
            >
              Download solicitado ao navegador. Confira o arquivo na pasta de
              downloads.
            </p>
          )}
        </>
      )}
    </section>
  )
}
