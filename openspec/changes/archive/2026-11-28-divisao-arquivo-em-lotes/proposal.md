## Why

Lojistas precisam dividir a cópia revisada em arquivos menores sem recortar manualmente e arriscar perder ou repetir produtos. A exportação integral existente já preserva dados e proteção; a próxima etapa aplica a mesma política a lotes escolhidos explicitamente.

## What Changes

- Escolher quantidade inteira de registros de dados por lote, sem contar cabeçalho.
- Preparar ZIP local com CSVs numerados, cabeçalho em todos e último lote com o restante, sem perda/duplicação.
- Conferir quantidade, faixas, tamanhos e valores de qualquer lote antes de autorizar proteção e baixar.
- Usar toda a cópia atual (CSV ou aba XLSX aberta), independente de mapeamento/filtros/página.
- Separar seletores, tabela mapeada e estado da cópia do componente de composição, que chegou a 537 linhas; preservar comportamento e acessibilidade existentes.
- Cancelar geração, invalidar snapshots obsoletos e preservar dados em memória; informar formato, limites e ausência de garantia ERP.

## Capabilities

### New Capabilities

- `csv-batch-export`: particionamento, conferência e download local de lotes CSV em ZIP.

### Modified Capabilities

Nenhuma mudança nos requisitos da exportação integral ou do relatório; o comportamento existente será reutilizado.

## Impact

Domínio puro de faixas, serialização CSV compartilhada, adaptador/Worker ZIP, download Blob compartilhado e painel shadcn com prévia existente por faixa. fflate/Papa Parse já instalados; sem novas dependências. Não criar layout ERP, XLSX de saída, outras abas, backend, persistência, cobrança, publicação ou identidade visual nesta change.
