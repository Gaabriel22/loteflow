import { defineConfig } from "cf/config"

export default defineConfig({
  worker: {
    name: "loteflow",
    compatibilityDate: "2026-11-29",
    workersDev: true,
    previewUrls: false,
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
    },
    observability: { enabled: false },
  },
})
