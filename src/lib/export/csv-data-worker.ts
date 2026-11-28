import type { DataExportInput } from "../../domain/export/data-export"
import type { CsvDataExport } from "./csv-data"
import { runWorkerJob } from "../workers/run-worker"

export function prepareCsvDataInWorker(
  input: DataExportInput,
  signal: AbortSignal,
): Promise<CsvDataExport> {
  if (signal.aborted)
    return Promise.reject(
      new DOMException("Preparação cancelada", "AbortError"),
    )
  const worker = new Worker(
    new URL("../../workers/csv-data.worker.ts", import.meta.url),
    { type: "module" },
  )
  return runWorkerJob<CsvDataExport, DataExportInput>(worker, { input, signal })
}
