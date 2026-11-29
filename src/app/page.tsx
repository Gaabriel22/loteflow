import { LockKeyhole, ArrowUpRight } from "lucide-react"
import { Brand } from "@/components/brand"
import { LandingHero } from "@/components/landing-hero"
import { Badge } from "@/components/ui/badge"
import { CsvImport } from "@/components/csv-import"
import { SampleDemo } from "@/components/sample-demo"
import { PremiumInterest } from "@/components/premium-interest"

export default function Home() {
  return (
    <>
      <a href="#conteudo" tabIndex={0} className="skip-link">
        Pular para o conteúdo
      </a>
      <header className="border-b border-border bg-card">
        <div className="page-container flex flex-wrap items-center justify-between gap-x-6 gap-y-4 py-5">
          <a
            aria-label="LoteFlow, página inicial"
            tabIndex={0}
            href="#inicio"
            className="min-w-0 rounded-sm"
          >
            <Brand />
          </a>
          <nav
            aria-label="Navegação principal"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold"
          >
            <a className="nav-link" href="#demonstracao" tabIndex={0}>
              Ver exemplo
            </a>
            <a
              className="nav-link inline-flex items-center gap-1"
              href="#importar-csv"
              tabIndex={0}
            >
              Preparar planilha{" "}
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </nav>
          <Badge variant="outline">Em construção</Badge>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1} className="page-container flex-1">
        <div id="inicio" />
        <LandingHero />
        <SampleDemo />
        <CsvImport />
        <PremiumInterest />
        <section
          aria-labelledby="privacy-title"
          className="border-t border-border py-12 sm:py-16"
          id="privacidade"
        >
          <div className="grid gap-6 sm:grid-cols-[0.7fr_1.3fr] sm:gap-12">
            <div>
              <LockKeyhole
                aria-hidden="true"
                className="mb-4 size-7 text-primary"
              />
              <h2
                className="text-2xl leading-tight font-bold tracking-tight sm:text-3xl"
                id="privacy-title"
              >
                Privacidade desde o início
              </h2>
            </div>
            <div className="grid max-w-2xl gap-4 leading-7 text-muted-foreground">
              <p>
                A demonstração usa dados fictícios. Arquivos CSV ou XLSX
                selecionados são lidos no navegador, sem envio ou armazenamento
                pelo site.
              </p>
              <p>
                Mapeamento, edição e validação acontecem localmente. Ao limpar o
                arquivo ou fechar a página, a revisão é descartada. Exporte a
                cópia que quiser guardar.
              </p>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-border bg-card">
        <div className="page-container grid gap-6 py-8 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-12">
          <div>
            <Brand />
            <p className="mt-3 text-xs text-muted-foreground">
              Projeto em construção.
            </p>
          </div>
          <div className="grid gap-2 text-sm leading-6 text-muted-foreground sm:justify-self-end">
            <p>Da planilha à próxima etapa, com mais clareza.</p>
            <p>Ferramenta independente. Sem vínculo com ERPs.</p>
          </div>
        </div>
      </footer>
    </>
  )
}
