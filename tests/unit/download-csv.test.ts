import { afterEach, describe, expect, it, vi } from "vitest"
import { downloadCsv } from "../../src/lib/export/download-csv"

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe("download local", () => {
  it("não aloca URL se falhar a criação do elemento de download", () => {
    vi.stubGlobal("document", {
      createElement: () => {
        throw new Error("bloqueado")
      },
    })
    const create = vi.spyOn(URL, "createObjectURL")
    expect(() => downloadCsv("dados")).toThrow("bloqueado")
    expect(create).not.toHaveBeenCalled()
  })
  it.each([false, true])(
    "libera link e URL mesmo com falha de click: %s",
    (fails) => {
      vi.useFakeTimers()
      const link = {
        href: "",
        download: "",
        click: vi.fn(() => {
          if (fails) throw new Error("blocked")
        }),
        remove: vi.fn(),
      }
      const append = vi.fn()
      vi.stubGlobal("document", { createElement: () => link, body: { append } })
      vi.stubGlobal("window", { setTimeout })
      const create = vi
        .spyOn(URL, "createObjectURL")
        .mockReturnValue("blob:local")
      const revoke = vi
        .spyOn(URL, "revokeObjectURL")
        .mockImplementation(() => {})
      if (fails)
        expect(() => downloadCsv("dados", "loteflow-dados.csv")).toThrow(
          "blocked",
        )
      else downloadCsv("dados", "loteflow-dados.csv")
      expect(link.download).toBe("loteflow-dados.csv")
      expect(create).toHaveBeenCalledOnce()
      expect(link.remove).toHaveBeenCalledOnce()
      expect(revoke).not.toHaveBeenCalled()
      vi.runAllTimers()
      expect(revoke).toHaveBeenCalledWith("blob:local")
    },
  )
})
