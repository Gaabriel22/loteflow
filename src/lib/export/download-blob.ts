type DownloadFilename =
  "loteflow-apontamentos.csv" | "loteflow-dados.csv" | "loteflow-lotes.zip"

export function downloadBlob(blob: Blob, filename: DownloadFilename): void {
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)
  try {
    link.href = url
    link.download = filename
    document.body.append(link)
    link.click()
  } finally {
    link.remove()
    // A URL precisa continuar válida até o navegador iniciar o download.
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000)
  }
}
