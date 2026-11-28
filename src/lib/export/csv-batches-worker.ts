import type { CsvBatchArchive, CsvBatchInput } from "./csv-batches"
import { runWorkerJob } from "../workers/run-worker"

export function prepareCsvBatchesInWorker(
  input: CsvBatchInput,
  signal: AbortSignal,
): Promise<CsvBatchArchive> {
  if (signal.aborted)
    return Promise.reject(
      new DOMException("Preparação cancelada", "AbortError"),
    )
  const worker = new Worker(
    new URL("../../workers/csv-batches.worker.ts", import.meta.url),
    { type: "module" },
  )
  return runWorkerJob<CsvBatchArchive, CsvBatchInput>(worker, { input, signal })
}
