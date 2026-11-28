export const MAX_BATCH_RECORDS = 20_000

export type BatchRange = { start: number; end: number }

export function parseBatchSize(value: string): number | null {
  if (!/^\d{1,5}$/.test(value)) return null
  const count = Number(value)
  return count >= 1 && count <= MAX_BATCH_RECORDS ? count : null
}

export function getBatchRanges(
  recordCount: number,
  batchSize: number,
): BatchRange[] {
  if (
    !Number.isSafeInteger(recordCount) ||
    recordCount < 0 ||
    recordCount > MAX_BATCH_RECORDS
  )
    throw new RangeError("Quantidade de registros fora do limite.")
  if (
    !Number.isSafeInteger(batchSize) ||
    batchSize < 1 ||
    batchSize > MAX_BATCH_RECORDS
  )
    throw new RangeError("Informe de 1 a 20.000 registros por lote.")
  return Array.from(
    { length: Math.ceil(recordCount / batchSize) },
    (_, index) => ({
      start: index * batchSize,
      end: Math.min((index + 1) * batchSize, recordCount),
    }),
  )
}
