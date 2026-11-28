"use client"

import { useMemo, useState } from "react"
import { BatchCorrections } from "./batch-corrections"
import { CsvColumnFields } from "./csv-column-fields"
import { MappedCsvPreviewTable } from "./mapped-csv-preview-table"
import { CsvDataExportPanel } from "./csv-data-export"
import { CsvBatchExportPanel } from "./csv-batch-export"
import { CsvValidationResults } from "./csv-validation-results"
import { RequiredFields } from "./required-fields"
import { ValidationProfilePicker } from "./validation-profile-picker"
import { Button } from "./ui/button"
import { useCsvWorkingCopy } from "@/hooks/use-csv-working-copy"
import {
  createEmptyCsvColumnMapping,
  deriveMappedCsvPreview,
  PRODUCT_CSV_FIELDS,
} from "@/domain/product-mapping/csv-column-mapping"
import { findDuplicateHeaders } from "@/domain/product-validation/headers"
import { DEFAULT_REQUIRED_FIELDS } from "@/domain/product-validation/types"
import type { ValidationProfileId } from "@/domain/profiles/catalog"
import type { ProductField } from "@/domain/product-fields"
import type { CsvPreview } from "@/lib/parsers/csv"

export function CsvColumnMapping({ preview }: { preview: CsvPreview }) {
  const [mapping, setMapping] = useState(createEmptyCsvColumnMapping)
  const [isEditing, setIsEditing] = useState(false)
  const [profileId, setProfileId] = useState<ValidationProfileId>("generic")
  const [requiredFields, setRequiredFields] = useState<ProductField[]>(() => [
    ...DEFAULT_REQUIRED_FIELDS,
  ])
  const { attachStatus, ...working } = useCsvWorkingCopy(preview)
  const headerFindings = useMemo(
    () => findDuplicateHeaders(preview.headers),
    [preview.headers],
  )
  const sessionKey = JSON.stringify([
    working.revision,
    mapping,
    profileId,
    requiredFields,
  ])
  const mappedPreview = useMemo(
    () => deriveMappedCsvPreview({ ...preview, ...working.preview }, mapping),
    [preview, mapping, working.preview],
  )

  function handleMappingChange(
    field: ProductField,
    columnIndex: number | null,
  ) {
    setMapping((current) => ({ ...current, [field]: columnIndex }))
  }

  return (
    <section
      aria-labelledby="csv-column-mapping-title"
      className="min-w-0 border-t border-border/70 pt-5"
    >
      <div>
        <h3
          className="text-base font-semibold text-foreground"
          id="csv-column-mapping-title"
        >
          Relacione colunas a campos de produto
        </h3>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Escolha uma coluna para cada campo. A validação genérica se aplica aos
          campos escolhidos sem alterar os valores.
        </p>
      </div>

      <p
        aria-atomic="true"
        aria-live="polite"
        className="mt-4 text-sm text-muted-foreground"
        id="csv-column-mapping-status"
        role="status"
      >
        {mappedPreview.fields.length} de {PRODUCT_CSV_FIELDS.length} campos
        mapeados.
      </p>

      <ValidationProfilePicker value={profileId} onChange={setProfileId} />
      <CsvColumnFields
        preview={preview}
        mapping={mapping}
        onChange={handleMappingChange}
      />

      <RequiredFields
        fields={mappedPreview.fields}
        requiredFields={requiredFields}
        onChange={setRequiredFields}
      />

      <p className="sr-only" id="csv-column-mapping-help">
        Cada opção inclui a posição da coluna para distinguir cabeçalhos iguais.
        Você pode usar uma coluna em mais de um campo.
      </p>

      <p
        ref={attachStatus}
        tabIndex={-1}
        className="mt-4 text-sm text-muted-foreground"
        id="csv-edit-status"
        role="status"
        aria-live="polite"
      >
        {working.editCount}{" "}
        {working.editCount === 1 ? "célula alterada" : "células alteradas"}.{" "}
        {working.preview.rows.length} registros na cópia de trabalho.{" "}
        {working.copy.removedRows.length}{" "}
        {working.copy.removedRows.length === 1
          ? "registro removido"
          : "registros removidos"}
        . {working.message}
      </p>
      {working.canUndo && (
        <Button onClick={working.undoBatch} type="button" variant="outline">
          Desfazer último lote
        </Button>
      )}
      {(working.editCount > 0 || working.copy.removedRows.length > 0) && (
        <Button
          className="h-auto min-h-11 max-w-full whitespace-normal"
          onClick={working.restoreAll}
          type="button"
          variant="outline"
        >
          Restaurar todas as alterações
        </Button>
      )}
      {preview.rows.length > 0 && (
        <BatchCorrections
          key={sessionKey}
          document={preview}
          copy={working.copy}
          mapping={mapping}
          onApply={working.applyBatch}
        />
      )}
      {mappedPreview.fields.length > 0 ? (
        <>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button
              onClick={() => setIsEditing((current) => !current)}
              type="button"
              variant="outline"
            >
              {isEditing ? "Concluir edição" : "Editar valores"}
            </Button>
          </div>
          {isEditing && (
            <p
              className="mt-2 text-sm text-muted-foreground"
              id="csv-edit-help"
            >
              Edite os valores como texto. As alterações ficam nesta prévia e
              podem ser restauradas.
            </p>
          )}
          <MappedCsvPreviewTable
            key={working.copy.removedRows.length}
            edits={working.copy.edits}
            rowIndexes={working.preview.rowIndexes}
            isEditing={isEditing}
            onEdit={working.editCell}
            onRestore={working.restoreCell}
            preview={mappedPreview}
          />
        </>
      ) : (
        <p className="mt-5 text-sm text-muted-foreground">
          Escolha ao menos uma coluna para ver a prévia organizada.
        </p>
      )}
      <CsvDataExportPanel
        key={`data-export:${sessionKey}`}
        document={preview}
        copy={working.copy}
      />
      <CsvBatchExportPanel
        key={`batch-export:${sessionKey}`}
        document={preview}
        copy={working.copy}
      />
      {(mappedPreview.fields.length > 0 ||
        headerFindings.length > 0 ||
        profileId === "bling-simple") && (
        <CsvValidationResults
          key={
            working.batchRevision +
            profileId +
            mappedPreview.fields
              .map(({ key, columnIndex }) => `${key}:${columnIndex}`)
              .join(",")
          }
          mappedPreview={mappedPreview}
          profileId={profileId}
          requiredFields={requiredFields}
          headerFindings={headerFindings}
          totalRecordCount={working.preview.rows.length}
        />
      )}
    </section>
  )
}
