# csv-batch-export Specification

## Purpose
Permitir dividir todos os registros atuais em lotes CSV com cabeçalho, conferência e proteção autorizada, reunidos em ZIP local sem perda ou duplicação.
## Requirements
### Requirement: Dividir registros atuais em faixas sem perda
A aplicação MUST permitir escolher de 1 a 20.000 registros de dados por lote, sem contar cabeçalho, e rejeitar vazio, zero, negativo, fração, expoente e valores fora do intervalo. MUST dividir todos os registros sobreviventes em faixas contíguas mantendo ordem, com cabeçalho em cada CSV e resto no último. MUST aplicar a mesma projeção de edições/remoções, preservação de colunas/linhas irregulares e proteção da exportação integral. MUST NOT usar página, filtros ou perfil para limitar dados ou prometer aceitação ERP.

#### Scenario: Divisão com resto
- **WHEN** há 5 registros atuais e a pessoa escolhe 2 por lote
- **THEN** os CSVs têm 2, 2 e 1 registros respectivamente, cada um com o mesmo cabeçalho; concatenar dados reconstitui os 5 na mesma ordem

#### Scenario: Quantidade inválida ou documento sem registros
- **WHEN** a quantidade é inválida ou não há registros atuais
- **THEN** a geração fica indisponível com orientação; não há ZIP vazio nem lote fictício só com cabeçalho

### Requirement: Conferir e autorizar lotes antes do download
A aplicação MUST mostrar total original/atual/removido, quantidade/tamanho de lotes, faixas globais, bytes e proteção, inclusive cabeçalhos repetidos por arquivo. MUST paginar manifesto até 100 lotes e permitir conferir valores de qualquer lote/coluna com até 100 registros por página. MUST exigir autorização explícita da proteção antes de baixar, mostrando formato CSV, limites da proteção, saída só da aba XLSX aberta e ausência de garantia de aceitação. Original/cópia MUST permanecer intactos.

#### Scenario: Conferir lote posterior à primeira página
- **WHEN** há mais de 100 lotes e a pessoa navega até o último e pede conferência
- **THEN** vê faixa e dados corretos desse lote, com numeração global e origem preservadas

#### Scenario: Autorizar proteção do ZIP
- **WHEN** os CSVs contêm cabeçalho/células de risco
- **THEN** prévia e contagens refletem apóstrofo somente na saída, e download permanece bloqueado até autorização

### Requirement: Gerar ZIP local cancelável com limites
Preparação MUST ocorrer em Worker com encerramento em resultado/erro/cancelamento/desmontagem, sem rede/persistência/log de dados. MUST gerar ZIP contendo somente CSVs numerados `loteflow-lote-00001.csv` etc. e baixar `loteflow-lotes.zip` por Blob/Object URL liberada após uso. Soma dos CSVs e ZIP MUST respeitar teto de 64 MiB cada, com erro acionável e nenhum download parcial. Alteração de tamanho do lote, cópia/configuração/arquivo/aba MUST invalidar preparação/autorização anteriores. UI MUST ser operável por teclado/toque, anunciar estados e manter foco e responsividade.

#### Scenario: Cancelar ou invalidar preparação
- **WHEN** a pessoa cancela, muda quantidade ou altera revisão enquanto prepara lotes
- **THEN** Worker encerra e nenhum resultado antigo pode iniciar download ou substituir a seleção atual

#### Scenario: Falha ou excesso de tamanho
- **WHEN** há erro na preparação/download ou limite excedido
- **THEN** não há download parcial, dados permanecem e a pessoa pode corrigir quantidade ou tentar novamente
