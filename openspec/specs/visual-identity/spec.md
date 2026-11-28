# visual-identity Specification

## Purpose
TBD - created by archiving change identidade-visual-frontend. Update Purpose after archive.
## Requirements
### Requirement: Identidade própria e assets locais

A aplicação MUST apresentar logo vetorial próprio no cabeçalho e rodapé, favicon coerente e tipografia local licenciada. Cores, tipografia e controles MUST usar tokens semânticos coerentes entre landing e área de revisão, preservando componentes shadcn existentes. A marca MUST ter nome acessível e símbolos decorativos MUST NOT duplicar anúncios.

#### Scenario: Reconhecer a marca
- **WHEN** a pessoa abre a página
- **THEN** identifica LoteFlow, encontra a mesma marca no rodapé e recebe favicon e fonte pela própria origem, sem chamada a provedor externo

### Requirement: Orientar a preparação com conteúdo factual

A landing MUST oferecer acesso claro ao exemplo e à importação local, identificar amostra fictícia e explicar abertura, revisão e exportação sem prometer compatibilidade com ERP. Navegação e link de salto MUST conduzir a destinos existentes. A apresentação MUST preservar interesse premium futuro e limites de privacidade.

#### Scenario: Começar pelo arquivo
- **WHEN** a pessoa ativa a ação para abrir sua planilha
- **THEN** alcança a seção de importação com campo CSV/XLSX acessível e limites visíveis

#### Scenario: Conhecer antes de importar
- **WHEN** a pessoa consulta a amostra e ativa a ação de testar gratuitamente
- **THEN** reconhece valores fictícios e alcança a demonstração funcional sem enviar arquivo

### Requirement: Preservar operação acessível e responsiva

A identidade MUST preservar teclado, foco visível, ordem de headings, contraste AA detectável, respeito a movimento reduzido e layout sem overflow de página em desktop, mobile e reflow. Tabelas MUST manter rolagem interna e controles abertos MUST permanecer legíveis. Edição, validação, prévia, cancelamento e download MUST manter seus contratos existentes sem alteração de valores por motivo visual.

#### Scenario: Operar por teclado em tela estreita
- **WHEN** a pessoa navega, abre um seletor e edita um registro em viewport estreito
- **THEN** enxerga foco/opções/valores e mantém rolagem da tabela sem sobreposição transparente ou overflow da página

#### Scenario: Preservar revisão e exportação
- **WHEN** a pessoa importa arquivo fictício, revisa e prepara a exportação
- **THEN** a interface usa a nova identidade e mantém validação, confirmações e conteúdo exportado conforme contratos existentes

### Requirement: Manter entrega estática e privacidade

A apresentação pública MUST permanecer estática sem nova API, analytics ou envio de planilhas. Assets MUST ser locais e SVGs MUST ser autorais estáticos, sem execução de conteúdo importado. Metadata e indexabilidade MUST permanecer factuais; schema MUST NOT inventar preços, avaliações ou certificação.

#### Scenario: Carregar a página pública
- **WHEN** o navegador carrega a página e sua identidade
- **THEN** não solicita fontes/ilustrações remotas e preserva title, description, robots e política de canonical existente
