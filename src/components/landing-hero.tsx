import { ArrowDown, ArrowUpRight, LockKeyhole } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

function ProductSample() {
  return (
    <div className="hero-sheet min-w-0 overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-7">
        <p className="font-semibold">Uma revisão começa por aqui.</p>
        <Badge variant="secondary">Amostra fictícia</Badge>
      </div>
      <Table
        className="min-w-160"
        containerAriaLabel="Amostra fictícia de produtos. Role para consultar todas as colunas."
      >
        <TableCaption className="sr-only">
          Amostra fictícia de uma planilha com SKU repetido e descrição ausente.
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">SKU</TableHead>
            <TableHead scope="col">Descrição</TableHead>
            <TableHead scope="col">Preço</TableHead>
            <TableHead scope="col">O que revisar</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className="font-mono">0012</TableCell>
            <TableCell>Camiseta básica</TableCell>
            <TableCell className="tabular-nums">49,90</TableCell>
            <TableCell>
              <Badge variant="destructive">SKU repetido</Badge>
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-mono">0012</TableCell>
            <TableCell>Bolsa de lona</TableCell>
            <TableCell className="tabular-nums">89,90</TableCell>
            <TableCell>
              <Badge variant="destructive">SKU repetido</Badge>
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-mono">0048</TableCell>
            <TableCell>—</TableCell>
            <TableCell className="tabular-nums">29,00</TableCell>
            <TableCell>
              <Badge variant="destructive">Descrição ausente</Badge>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <p className="border-t border-border px-5 py-3 text-xs leading-5 text-muted-foreground sm:px-7">
        Valores de exemplo. Nenhum dado é corrigido sem sua escolha.
      </p>
    </div>
  )
}

export function LandingHero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="pb-16 pt-10 sm:pb-20 sm:pt-16"
    >
      <h1
        id="hero-title"
        className="max-w-5xl text-balance text-[clamp(1.75rem,9.25vw,2.25rem)] leading-[1.08] font-extrabold tracking-tight sm:text-6xl lg:text-7xl"
      >
        Mais clareza ao preparar planilhas de produtos.
      </h1>
      <div className="mt-7 grid items-end gap-7 lg:grid-cols-[1fr_auto] lg:gap-12">
        <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
          Consulte uma prévia local de arquivos CSV ou XLSX, relacione colunas,
          revise apontamentos e exporte sua cópia. Tudo no navegador, sem enviar
          sua planilha.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            size="lg"
            nativeButton={false}
            render={<a href="#importar-csv" role="link" />}
          >
            Abrir minha planilha{" "}
            <ArrowUpRight aria-hidden="true" data-icon="inline-end" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={<a href="#demonstracao" role="link" />}
          >
            Testar gratuitamente{" "}
            <ArrowDown aria-hidden="true" data-icon="inline-end" />
          </Button>
        </div>
      </div>
      <div className="mt-10 grid gap-5 border-t border-border pt-5 sm:mt-12 lg:grid-cols-[1fr_auto] lg:items-center">
        <ol
          aria-label="Etapas para preparar a planilha"
          className="flex flex-wrap gap-x-7 gap-y-3 text-sm font-medium"
        >
          {["Abrir arquivo", "Revisar dados", "Exportar cópia"].map(
            (step, index) => (
              <li key={step} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs text-secondary-foreground"
                >
                  {index + 1}
                </span>
                {step}
              </li>
            ),
          )}
        </ol>
        <p className="flex items-center gap-2 text-sm font-medium text-foreground">
          <LockKeyhole
            aria-hidden="true"
            className="size-4 shrink-0 text-primary"
          />
          Sem cadastro. Arquivos locais.
        </p>
      </div>
      <div className="mt-6">
        <ProductSample />
      </div>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        Validações genéricas e perfil Bling experimental. A revisão não garante
        aceitação por ERP.
      </p>
    </section>
  )
}
