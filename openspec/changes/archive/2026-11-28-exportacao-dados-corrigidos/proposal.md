## Why

Lojistas já corrigem a cópia de trabalho, mas só conseguem baixar apontamentos. Precisam exportar todos os dados atuais para continuar o preparo da importação, sem perder colunas não mapeadas ou alterações confirmadas.

## What Changes

- Preparar CSV completo local em Worker, independente de mapeamento, página, filtros ou existência de apontamentos.
- Preservar ordem, cabeçalhos inclusive repetidos/vazios, linhas irregulares, textos e colunas extras; incluir só edições e remoções confirmadas.
- Conferir original, cópia e valor exportado em prévia paginada por coluna, com contagem de células protegidas e diferenças entre formato de entrada e saída.
- Exigir autorização da política de proteção antes de baixar; nunca modificar a cópia por proteção de exportação.
- Cancelar geração, descartar preparação obsoleta, tratar erros e liberar Worker/Object URL.
- Corrigir quebra do cabeçalho público em telas muito estreitas, identificada na revisão de reflow, sem alterar conteúdo ou metadados.

## Capabilities

### New Capabilities

- `csv-data-export`: preparação, conferência e download local dos dados completos da cópia atual.

### Modified Capabilities

- `csv-editing`: substituir a restrição temporária de exportação por download explícito após conferência de escopo e proteção.

## Impact

Política pura em domínio, serialização/adaptador em lib/export, Worker, componentes shadcn e integração à cópia de trabalho. Reutilizar Papa Parse e download local; sem dependências novas. Saída CSV também para aba XLSX aberta, sem formato, outras abas ou metadados de workbook. Não criar XLSX de saída, lotes, layout ERP, API, persistência, publicação ou identidade visual nesta change.
