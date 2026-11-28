import type { DataExportInput } from "../domain/export/data-export"
import { createCsvDataExport } from "../lib/export/csv-data"

self.onmessage = (event: MessageEvent<DataExportInput>) => {
  try {
    self.postMessage({
      type: "result",
      outcome: createCsvDataExport(event.data),
    })
  } catch {
    self.postMessage({ type: "error" })
  }
}
