import { downloadBlob } from "./download-blob"

export function downloadCsv(
  csv: string,
  filename:
    | "loteflow-apontamentos.csv"
    | "loteflow-dados.csv" = "loteflow-apontamentos.csv",
): void {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
  downloadBlob(blob, filename)
}
