## Context

O documento textual original e as edições esparsas usam índices estáveis. A projeção da tabela pode preencher células ausentes para edição, o que não deve completar silenciosamente linhas irregulares na saída. O relatório existente exporta apenas campos mapeados e possui nome próprio.

## Goals / Non-Goals

**Goals:** dados completos atuais, colunas extras, ordem e textos preservados, política explícita de proteção, conferência, cancelamento e download local.

**Non-Goals:** saída XLSX, layout ERP, restauração de estilos/tipos originais, lotes, novas regras de validação ou publicação.

## Decisions

- `src/domain/export/data-export.ts`: projetar cada linha do original com edições, preservando largura natural; estender só até a coluna editada quando necessário. Guardar ordem, ignorar somente índices removidos confirmados. Política de proteção pura compartilhada entre prévia e serialização. Domínio não importa Papa Parse ou React.
- `src/lib/export/csv-data.ts`: Papa Parse sobre matriz de strings, sem objetos keyed por cabeçalho. Isso preserva nomes repetidos/vazios, linhas curtas e colunas excedentes. Saída UTF-8/BOM, `;`, CRLF e aspas em todas as células, sem skipEmptyLines ou conversão numérica. Não prometer identidade byte a byte com entrada.
- `src/workers/csv-data.worker.ts` e adaptador `src/lib/export/csv-data-worker.ts`: preparação assíncrona cancelável com infraestrutura existente. Resultado contém CSV e metadados (contagens e largura), sem duplicar matriz original no retorno. Limite de saída de 64 MiB, erro explícito sem arquivo parcial. Contagem de bytes no Worker.
- `src/components/csv-data-export.tsx` e `data-export-preview.tsx`: preparar, conferir e depois baixar `loteflow-dados.csv`. Prévia paginada de até 100 registros, por coluna selecionável, mostra original, cópia e CSV como texto JSON (inclui cabeçalho). Colunas não mapeadas também são selecionáveis. Números da cópia e linhas de origem explícitos. Select, Field, Table, Checkbox, Alert, Button e Pagination existentes; sem dependências novas.
- Proteção única e explícita: prefixar apóstrofo em cabeçalhos/células iniciados por sinais de fórmula ASCII/fullwidth, inclusive após espaços/controles, e controles iniciais. Prévia e contagem usam a mesma função. Exigir checkbox de autorização antes de baixar, mesmo quando contagem for zero. Não oferecer saída sem proteção nesta etapa. A proteção pode mudar códigos e negativos no CSV e afetar importações; não altera memória. Nenhuma estratégia é universal entre programas e reabertura de CSV: informar limites e recomendar conferir no destino.
- Snapshot identificado pela revisão/configuração da cópia no pai. Edição/restauração/lote/mapeamento/perfil/obrigatoriedade/arquivo/aba desmontam preparação, encerram Worker e removem CSV/consentimento antigos. Paginação/filtro não limitam exportação. Cancelar preserva foco no botão de preparo, descarte libera string. Falha ao gerar/baixar permite nova tentativa sem anunciar salvamento concluído.
- Reutilizar `downloadCsv` com nome opcional restrito aos dois nomes fixos da aplicação; manter nome padrão do relatório e revogação de URL em finally. Sem nomes importados em URL/filename/log.

## Risks / Trade-offs

- Reflow com scrollbar convencional: comparar scrollWidth com clientWidth, não somente innerWidth. Revisão encontrou selo do cabeçalho excedendo a área útil em 4 px; permitir quebra com gap no header resolve o overflow sem mudar conteúdo público.

- Proteção pode afetar valores aceitos pelo destino: contagem, prévia e autorização explícitas; nunca prometer aceitação ERP ou proteção universal.
- CSV de aba XLSX não preserva workbook: explicar saída textual somente da aba aberta. Zeros preservados nos bytes não impedem inferência de tipos por planilhas.
- Preparação grande: Worker, teto de bytes e cancelamento. Medir 20.000 registros, duração, heap da página (sem atribuir pico do Worker), DOM, rede e encerramento. Core Web Vitals no destino continuam na etapa Cloudflare.
- Resultado obsoleto: desmontagem e identidade do AbortController impedem download tardio.
- Orientação OWASP genérica não detalha CSV: complementar com página primária CSV Injection e documentação Papa Parse. Context7 não encontrou Papa Parse; usar documentação oficial e código instalado 5.7.0.
- Better Writing prefere desfazer para ações reversíveis; autorização aqui explica mudanças do arquivo externo, sem modal desnecessário. Nenhuma API/SEO/schema público novo. Guia local Next.js confirma fronteira client existente.
