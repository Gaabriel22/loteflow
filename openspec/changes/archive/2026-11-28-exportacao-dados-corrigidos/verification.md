# Verificação — exportação dos dados corrigidos

## Resultado

CSV integral da cópia atual, independente de mapeamento/apontamentos/página/filtros. Inclui edições e remoções confirmadas, colunas não mapeadas e excedentes. A projeção preserva a largura natural das linhas, estendendo somente até uma coluna efetivamente editada. Cabeçalhos vazios/repetidos não viram chaves de objeto.

Preparação em Worker, conferência por coluna e página, autorização explícita da proteção e download `loteflow-dados.csv`. Original/cópia permanecem intactos pela proteção. Ações/configurações que invalidam a revisão removem preparação e autorização anteriores. Saída CSV textual também para aba XLSX aberta, sem workbook/layout ERP. Relatório de apontamentos mantém nome e comportamento próprios.

## Verificações automatizadas

- **169 testes unitários em 20 arquivos passaram**. Os 29 novos cobrem roundtrip, BOM, aspas/separadores/quebras, cabeçalhos vazios/repetidos, linhas curtas/excedentes/vazias, precisão/zeros, removidos/edições, extensão mínima, teto exato/excedido de bytes, 20.000 registros, sinais ASCII/fullwidth e controles, imutabilidade e liberação de link/URL inclusive quando click falha.
- **54 testes E2E Chromium passaram contra build de produção**, incluindo 6 novos. Cobrem dados sem mapeamento e colunas extras, arquivo completo de 205/20.000 registros, proteção/autorização, paginação, alterações/remoções, restauração, obsolescência, cancelamento, falha de Worker/download e recuperação, cabeçalho isolado, XLSX/aba e separação do relatório.
- Payload de HTML em célula foi exportado/renderizado como texto, sem buscar a URL contida. Nenhuma dependência nova, alteração de package.json/lock ou chamada de API.
- Lint, typecheck, Prettier, build, `git diff --check` e OpenSpec estrito passaram. OpenSpec validou 15 itens antes do arquivamento.
- Axe não detectou violações nos cenários cobertos; checkbox por Space, download por Enter, Select por teclado/Escape e retorno de foco no cancelamento/descarte verificados.

## Revisão pelo MCP Playwright em 28/11/2026

- Produção, arquivo fictício com **20.000 registros**, sem mapeamento. Preparação até tabela visível em **138 ms** locais. CSV de **717.804 bytes**, 3 colunas e 1 célula protegida. Validação do Blob confirmou 20.000 registros mais cabeçalho, último SKU `0019999`, zeros/precisão e proteção da célula de risco.
- Tabela de conferência com 100 registros de dados, mais cabeçalho do arquivo e linha de títulos (102 linhas DOM). Coluna não mapeada Extra selecionada, original e valor protegido conferidos. Download com nome próprio, sem depender de apontamentos.
- **2 Workers criados e 2 encerrados; 1 Object URL criada e 1 revogada** após solicitar o download. Revogação aguardada por condição, sem sleep fixo. Descarte retirou a prévia e devolveu foco; limpar arquivo retirou o painel.
- Nenhuma requisição externa/não GET, nenhum erro/aviso no console da página, localStorage/sessionStorage vazios. Nenhum conteúdo da planilha é enviado, persistido, interpolado em URL/nome de arquivo ou registrado pela aplicação.
- Heap observado da página: aproximadamente **27,3 MB**, sem incluir pico do Worker. Tempo/heap são medições locais com automação, não Core Web Vitals ou garantias para outros dispositivos. Medição no destino permanece na etapa Cloudflare.
- Capturas desktop 1.440 px, mobile 390 px e reflow 195 px inspecionadas. Após corrigir a quebra do cabeçalho público, scrollWidth/clientWidth ficaram 375/375 em 390 px e 180/180 em 195 px. A diferença anterior de 4 px vinha do selo “Em construção” e era mascarada pela comparação com innerWidth. O novo teste compara com clientWidth; a revisão MCP confirmou zero elementos fora da área útil. Popup contido (larguras 303/144), Escape devolvendo foco; rolagem horizontal restrita à tabela.
- Tentativa `Control++` não alterou innerWidth/devicePixelRatio no MCP. Reflow de 390 para 195 CSS px representa largura útil equivalente a 200%, **sem confirmar zoom nativo real**. Não foi feita auditoria com leitor de tela ou WCAG completa. Um comando manual tentou acionar Primeira página já desabilitada e expirou; a inspeção foi retomada no controle correto, sem mudança de código ou erro da aplicação.

## Skills consultadas e regras aplicadas

Tecnologia primeiro:

- **JavaScript Pro** e referência Browser APIs: execução pesada em Worker; tratamento de erros/AbortController; encerramento e recursos; módulos ESM e funções sem mutação de parâmetros.
- **React State Management:** estado local e snapshot sob o proprietário da cópia, projeção derivada e invalidação por chave da revisão; sem store adicional.
- **shadcn:** Select/SelectGroup, Field, Checkbox, Table, Alert, Button e Pagination existentes; variantes/tokens semânticos. CLI docs consultado, URLs oficiais previamente lidas nesta conversa reaproveitadas. Sem reinstalar componentes existentes.
- **Playwright Best Practices:** papéis/nomes acessíveis, auto-wait/assertions, bloqueio de Worker por Promise/route e fixtures locais; nenhum sleep fixo nos novos testes.
- **Secure Code Guardian:** superfície de entrada identificada, payload XSS testado como texto e ausência de dados sensíveis em logs. Nenhuma regra de auth/backend foi introduzida fora do escopo.
- **Clean Code:** nomes orientados à responsabilidade, projeção e proteção puras separadas da serialização, testes por resultado. Avaliação qualitativa 9/10: componente de mapeamento preexistente ainda extenso, mas integração nova é uma composição de componente próprio.
- **SOLID:** domínio independente de React/Papa Parse/Worker; contratos pequenos e adaptação de infraestrutura separada.
- **Separation of Concerns:** política/projeção em domain/export, CSV/adaptador em lib/export, execução em workers e apresentação em componentes dedicados.
- **Better Writing:** verbos nas ações, autorização descrevendo alteração efetiva do CSV, limites explícitos e falhas com próximo passo; não anunciar salvamento concluído.
- **Accessibility:** nomes, grupos, tabelas semânticas, foco e status; verificação axe/manual sem alegar conformidade total.
- **OpenSpec Propose/Apply:** artefatos/decisões antes do código, requisitos observáveis, tarefas acompanhadas e evidências registradas.

## Candidatas comparadas e consultas que não responderam

JavaScript Pro e React State Management foram escolhidas em conjunto: Worker/recursos e estado são dimensões distintas. Separation of Concerns/SOLID precederam o desenho. `frontend-design` permanece reservada à change visual; shadcn atende a composição funcional atual.

**OWASP Security** não detalha CSV Injection. A próxima skill, **Secure Code Guardian**, trouxe checkpoints concretos para XSS/logs, mas também não especifica serialização CSV. Para essa lacuna, Context7 foi consultado e não encontrou Papa Parse entre as bibliotecas resolvidas; nenhuma biblioteca não relacionada foi usada. A documentação oficial e o código instalado foram consultados como fallback:

- [Papa Parse — unparse](https://www.papaparse.com/docs): matriz, configuração de aspas/escape e saída textual; código instalado 5.7.0 confirmou largura por linha sem objeto de cabeçalhos.
- [OWASP — CSV Injection](https://community.owasp.org/attacks/CSV_Injection): risco de fórmula/separadores/aspas, variantes fullwidth e ausência de estratégia universal. A proteção adotada é mitigação explícita, sem garantia universal.
- [MDN — revokeObjectURL](https://developer.mozilla.org/en-US/docs/Web/API/URL/revokeObjectURL_static): liberar referência após uso. Download existente preserva revogação em finally e nome padrão do relatório.

## Conflitos e limites

A sugestão de Jest da skill JavaScript cede ao Vitest definido pelo projeto. Orientações genéricas de logs/servidor de segurança não autorizam transmitir conteúdo; a regra explícita de privacidade local prevalece. Preservação de valores e proteção contra fórmulas conflitam no arquivo externo: a política é mostrada na prévia e precisa de autorização; a cópia nunca recebe o prefixo. Valores não classificados como risco permanecem iguais.

Limite de saída: 64 MiB, verificado no Worker sem download parcial. A verificação não equivale a pico máximo de memória do processo: strings/matrizes e cópia de mensagem também ocupam memória. Não há exportação sem proteção, XLSX de saída, divisão em lotes, novas regras Bling ou garantia de importação. O header público recebeu somente ajuste de quebra/espaçamento; conteúdo e metadados não mudaram. Title/description conferidos no navegador. SEO/schema/CSP/hosting não foram alterados; rota pública continua estática, identidade visual antes do deploy e Cloudflare preservados no roadmap.
