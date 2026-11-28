## Context

A cópia usa índices de origem e remoções reversíveis. A exportação integral já define projeção natural, proteção e CSV. fflate 0.8.3 (MIT) já integra o projeto para XLSX; não há necessidade de nova dependência.

## Goals / Non-Goals

**Goals:** partir todos os registros atuais em faixas contíguas, conferir qualquer lote e baixar um ZIP local autorizado.

**Non-Goals:** impor limite ERP, gerar XLSX, alterar dados, criar backend ou executar vários downloads automáticos.

## Decisions

- Refatoração motivada pela revisão do usuário: `CsvColumnMapping` chegou a 537 linhas, acumulando composição, seletores, tabela e ciclo da cópia. Extrair `csv-column-fields.tsx`, `mapped-csv-preview-table.tsx` e `src/hooks/use-csv-working-copy.ts`. Seletores traduzem opções em índices, tabela mantém paginação local e hook preserva edições/remoções/undo/revisões/foco. O pai mantém configuração e composição. Não trocar modelo, IDs, textos ou regras de invalidação; testar os fluxos existentes completos. Não criar uma camada genérica de configuração ou um componente com dezenas de opções.

- `src/domain/export/batch-ranges.ts`: validar quantidade decimal inteira de 1 a 20.000 e produzir faixas [start,end), com zero lotes para zero registros. Sugestão 1.000 editável e sem garantia de aceitação. Não vincular ao perfil Bling.
- Extrair serialização por matriz para função compartilhada em `csv-data.ts`, preservando a exportação integral. `csv-batches.ts` projeta índices sobreviventes uma vez e serializa cada faixa com o mesmo cabeçalho e proteção. Não reprocessar todo o documento para cada lote.
- CSVs `loteflow-lote-00001.csv` etc., em ordem numérica, dentro de `loteflow-lotes.zip`. Nomes fixos não usam entrada do usuário e não permitem caminhos. Manifesto em memória com faixa, quantidade, bytes e células protegidas (cabeçalho contado em cada arquivo). Sem arquivo extra no ZIP.
- fflate `zipSync` com nível 0 dentro de Worker próprio: armazenar sem compressão de conteúdo evita esforço e Workers adicionais por arquivo; toda execução permanece fora da UI e cancelável por terminate. A recomendação geral da biblioteca por zip assíncrono é voltada à compressão em paralelo; não criar uma árvore de Workers para arquivos armazenados. mtime fixo em 1980 para não depender do relógio. Teto de 64 MiB para soma dos CSVs e ZIP final, sem download parcial. Transferir ArrayBuffer do ZIP ao devolver resultado.
- `src/lib/export/csv-batches-worker.ts` e `src/workers/csv-batches.worker.ts`: reutilizar AbortController/runWorkerJob e encerramento em sucesso/erro/cancelamento/desmontagem. Mudanças de cópia/configuração/arquivo/aba ou tamanho do lote invalidam preparação e autorização.
- `src/components/csv-batch-export.tsx` e `batch-manifest.tsx`: Input/Field para tamanho; Table/Pagination com até 100 lotes por página e botão de conferir qualquer lote. Evitar Select com até 20.000 opções. `DataExportPreview` recebe faixa opcional, mantendo comportamento integral e numeração global, para conferir cabeçalho/original/cópia/CSV por coluna e página de até 100 registros. Autorização explícita da mesma proteção antes do ZIP; não altera dados em memória.
- Compartilhar criação/revogação de Object URL em `download-blob.ts` entre CSV e ZIP, preservando comentário sobre revogação após iniciar download. Documento/link criados antes da URL, para não deixar URL viva se criação do elemento falhar. Nome e comportamento do CSV/relatório mantidos.
- UI de erro com próxima ação, estado anunciado e retorno de foco ao cancelar/descartar. Tokens/variantes shadcn, nomes distintos de tabelas/paginações, conteúdo importado como texto. Sem nova animação ou metadado/SEO/schema público.

## Risks / Trade-offs

- Muitos lotes de um registro: manifesto pode ter 20.000 entradas; paginar DOM e medir esse limite. Repetição de cabeçalho pode atingir teto; orientar tamanho maior ou arquivo menor.
- Memória do ZIP: limite de saída não representa pico do processo. Worker guarda CSVs codificados e constrói ZIP; medir heap da página separadamente, sem alegar pico do Worker ou Core Web Vitals. Preview Cloudflare continua na etapa de publicação.
- Proteção pode modificar negativos/códigos nos CSVs: mesma política explícita, contagens, prévia e autorização; não oferecer promessa universal de segurança/compatibilidade.
- Nomes repetidos e linhas irregulares: trabalhar com matriz e índices, manter cabeçalho e larguras naturais; testar concatenação dos CSVs sem repetir cabeçalhos no resultado reconstituído.
- Sugestão de Jest da skill JavaScript cede ao Vitest do projeto. Better Writing e Accessibility orientam autorização/foco, sem modal extra. Zoom nativo/leitor de tela exigem evidência própria; reflow não equivale a auditoria completa.
