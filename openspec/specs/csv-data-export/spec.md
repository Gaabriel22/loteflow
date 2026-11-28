# csv-data-export Specification

## Purpose
Permitir preparar, conferir e baixar localmente todos os dados atuais em CSV, preservando colunas e registros com autorização explícita da proteção de exportação.
## Requirements
### Requirement: Exportar todos os dados atuais sem perda silenciosa
A aplicação MUST preparar CSV local dos registros sobreviventes da cópia atual, sem exigir mapeamento, apontamentos ou correções. MUST preservar ordem, cabeçalhos repetidos/vazios, colunas não mapeadas, excedentes, linhas curtas, células vazias e texto sem conversão numérica. MUST aplicar somente edições e remoções confirmadas, além da proteção de exportação autorizada. MUST NOT completar linhas curtas além do necessário para uma edição em coluna ausente. Saída MUST usar UTF-8/BOM, ponto e vírgula, CRLF e escape correto, independente do formato CSV/XLSX de entrada.

#### Scenario: Exportar sem mapeamento
- **WHEN** a pessoa prepara dados de arquivo com colunas não mapeadas e cabeçalhos repetidos
- **THEN** o CSV inclui todas as colunas e todos os registros atuais, independente de página/filtros

#### Scenario: Manter linhas irregulares
- **WHEN** uma linha tem menos ou mais células que o cabeçalho
- **THEN** a saída preserva sua largura natural e valores; edição em coluna ausente só estende até essa coluna

#### Scenario: Exportar aba XLSX
- **WHEN** a pessoa prepara dados de uma aba aberta
- **THEN** o CSV contém somente os valores atuais dessa aba, sem prometer workbook, estilos ou tipos originais

### Requirement: Conferir dados e autorizar proteção
A aplicação MUST mostrar quantidade atual/original/removida, escopo integral, formato e limitações antes do download. MUST oferecer prévia paginada de até 100 registros por coluna, incluindo cabeçalho, com original/cópia/CSV e origem. MUST prefixar apóstrofo somente no CSV para sinais de fórmula ASCII/fullwidth após espaços/controles ou controles iniciais, usando aspas/escape em todas as células. MUST contar células protegidas, inclusive cabeçalho, e exigir autorização explícita antes de baixar. MUST NOT executar conteúdo, modificar original/cópia ou afirmar segurança universal e aceitação ERP.

#### Scenario: Conferir proteção
- **WHEN** uma célula ou cabeçalho contém texto de risco, inclusive negativo ou início de fórmula após espaço
- **THEN** a prévia mostra o apóstrofo no valor CSV e mantém original/cópia intactos; baixar exige autorização

#### Scenario: Exportar cabeçalho sem dados
- **WHEN** o arquivo tem cabeçalho válido e nenhum registro atual, inclusive após remoções
- **THEN** a preparação permite baixar somente cabeçalho e explica zero registros

### Requirement: Preparar e baixar snapshot local cancelável
Preparação MUST executar em Worker, sem rede/persistência, com cancelamento, falhas acionáveis e teto de 64 MiB de saída, sem download parcial. MUST encerrar Worker ao concluir, falhar, cancelar ou desmontar. Alterar dados/configuração/arquivo/aba MUST invalidar preparação e autorização antigas. Download MUST usar nome fixo `loteflow-dados.csv`, Blob/Object URL e liberar a URL após iniciar, sem alegar que arquivo foi salvo. UI MUST funcionar por teclado, toque, nomes acessíveis, anúncios e foco, com rolagem horizontal restrita à tabela.

#### Scenario: Cancelar ou mudar dados
- **WHEN** a pessoa cancela preparação ou altera a revisão antes do download
- **THEN** Worker encerra, nenhum download tardio ocorre e a preparação antiga não pode ser usada

#### Scenario: Falha ao preparar ou baixar
- **WHEN** ocorre falha no Worker, tamanho acima do limite ou falha ao iniciar download
- **THEN** nenhum arquivo parcial é baixado e a pessoa pode tentar novamente sem perder dados
