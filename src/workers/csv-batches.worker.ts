import {
  createCsvBatchArchive,
  type CsvBatchInput,
} from "../lib/export/csv-batches"

self.onmessage = (event: MessageEvent<CsvBatchInput>) => {
  try {
    const outcome = createCsvBatchArchive(event.data)
    self.postMessage(
      { type: "result", outcome },
      { transfer: [outcome.bytes.buffer] },
    )
  } catch {
    self.postMessage({ type: "error" })
  }
}
