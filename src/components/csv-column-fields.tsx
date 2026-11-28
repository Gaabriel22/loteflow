import type { CsvColumnMapping } from "@/domain/product-mapping/csv-column-mapping"
import { PRODUCT_CSV_FIELDS } from "@/domain/product-mapping/csv-column-mapping"
import type { ProductField } from "@/domain/product-fields"
import type { CsvPreview } from "@/lib/parsers/csv"
import { Field, FieldGroup, FieldLabel } from "./ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select"

const UNMAPPED_COLUMN_VALUE = "__unmapped__"

function getColumnOptionLabel(preview: CsvPreview, columnIndex: number) {
  const header = preview.headers[columnIndex]?.trim()
  return header
    ? `Coluna ${columnIndex + 1}: ${header}`
    : `Coluna ${columnIndex + 1}`
}

function getColumnIndex(value: string | null) {
  return value === null || value === UNMAPPED_COLUMN_VALUE
    ? null
    : Number(value)
}

export function CsvColumnFields({
  preview,
  mapping,
  onChange,
}: {
  preview: CsvPreview
  mapping: CsvColumnMapping
  onChange: (field: ProductField, columnIndex: number | null) => void
}) {
  return (
    <FieldGroup className="mt-4 grid min-w-0 gap-4 sm:grid-cols-2">
      {PRODUCT_CSV_FIELDS.map((field) => {
        const selectId = `csv-column-${field.key}`
        const selected = mapping[field.key]
        return (
          <Field key={field.key}>
            <FieldLabel htmlFor={selectId}>{field.label}</FieldLabel>
            <Select
              value={
                selected === null ? UNMAPPED_COLUMN_VALUE : String(selected)
              }
              onValueChange={(value) =>
                onChange(field.key, getColumnIndex(value))
              }
            >
              <SelectTrigger
                aria-describedby="csv-column-mapping-help"
                className="w-full"
                id={selectId}
              >
                <SelectValue placeholder="Não mapeado">
                  {(value: string | null) => {
                    const column = getColumnIndex(value)
                    return column === null
                      ? "Não mapeado"
                      : getColumnOptionLabel(preview, column)
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  <SelectItem value={UNMAPPED_COLUMN_VALUE}>
                    Não mapeado
                  </SelectItem>
                  {Array.from(
                    { length: preview.columnCount },
                    (_, columnIndex) => (
                      <SelectItem key={columnIndex} value={String(columnIndex)}>
                        {getColumnOptionLabel(preview, columnIndex)}
                      </SelectItem>
                    ),
                  )}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        )
      })}
    </FieldGroup>
  )
}
