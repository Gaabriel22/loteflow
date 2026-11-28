# Verificação — divisão local em lotes

## Entrega e refatoração

ZIP local de CSVs numerados, com quantidade de registros de dados escolhida entre 1 e 20.000, cabeçalho em todos os arquivos e restante no último. Mantém ordem, edições/remoções confirmadas, colunas não mapeadas/excedentes e linhas irregulares; usa exatamente a serialização/proteção da exportação integral. Não há layout ERP, novas dependências, armazenamento ou API.

A revisão do usuário identificou acúmulo de responsabilidades em `csv-column-mapping.tsx`. O arquivo foi de **537 para 208 linhas**, com separação por responsabilidade:

- `csv-column-fields.tsx` (90 linhas): opções/mapeamento dos cinco campos.
- `mapped-csv-preview-table.tsx` (164 linhas): tabela e paginação local da prévia mapeada.
- `use-csv-working-copy.ts` (101 linhas): edições, remoções, restauração, desfazer, revisões e foco após ações.
- O pai mantém configuração e composição das etapas. Não houve mudança de IDs/textos, numeração, contratos de origem ou regras de invalidação. Callback ref fica separada do modelo de estado; o linter não foi desativado para permitir a extração.

## Verificações automatizadas

- **190 testes unitários em 21 arquivos passaram**. Novos casos cobrem quantidade válida/inválida, faixas contíguas, resto, zero registros, teto de soma/ZIP, cabeçalhos/proteção/bytes, reconstituição sem perda/duplicação, edições/remoções, linhas curtas/excedentes e **20.000 lotes de um registro**. Download compartilhado continua liberando URL/link em sucesso/falha; criação de elemento com falha não aloca URL.
- **60 testes E2E Chromium passaram no build de produção**, incluindo 6 novos de lotes. Casos novos extraem o ZIP e reconstituem dados, cobrem autorização, colunas extras/cabeçalhos repetidos/vazios, manifesto de 205 lotes, conferência do último, quantidade inválida, documento sem dados, edição/remoção, cancelamento por alteração de quantidade, erro/recuperação, mudança de mapeamento, falha/repetição de download e XLSX/troca de aba.
- A suíte existente inteira passou após a extração: mapeamento, regressão de sobreposição do Select, edição/restauração por célula, remoções/desfazer, filtros, registro 101, origem, perfis, CSV integral, relatório e XLSX. Não foram criados testes que apenas espelham a movimentação de código.
- Axe não encontrou violações nos cenários cobertos, inclusive com CSV integral e lotes preparados simultaneamente. `useId` evita IDs de coluna duplicados entre prévias. Foco após conferir lote, Escape, cancelar/descarte e controles por teclado/toque verificados.
- Lint, typecheck, formato, build, diff check e OpenSpec estrito passaram. A última verificação de formato exigiu reaplicar Prettier somente ao teste novo; não houve alteração de comportamento após a aprovação dos E2E.
- package.json e lockfile sem mudanças. fflate 0.8.3 e Papa Parse 5.7.0 já faziam parte do projeto; arquivos grandes continuam fora da thread da interface.

## Revisão MCP Playwright em 28/11/2026

- Produção com CSV fictício de **20.000 registros**, tamanho **1 por lote**. Preparação até manifesto visível em **1.736 ms** locais. ZIP de **3.277.801 bytes** com 20.000 CSVs; **20.001 células protegidas** (cabeçalho de risco repetido em cada arquivo mais uma célula de dados).
- Manifesto renderizou 100 lotes mais linha de títulos (101 linhas DOM). Última página e lote 20.000 conferidos; SKU `0019999` presente. Prévia desse lote teve um registro de dados, cabeçalho do arquivo e títulos da tabela (3 linhas DOM).
- Download `loteflow-lotes.zip` por teclado. **2 Workers criados/2 encerrados, 1 Object URL criada/1 revogada**. Sem requisição externa/não GET, nenhum erro/aviso de console e localStorage/sessionStorage vazios. Heap observado da página: aproximadamente **32,8 MB**, excluindo pico do Worker; métricas locais com automação não representam Core Web Vitals ou garantias para outros dispositivos.
- Capturas desktop (1.440 px), mobile (390 px) e reflow (195 px) inspecionadas. Após aguardar devolução de foco do popup, scrollWidth/clientWidth foram **375/375** e **180/180**, respectivamente. Popup contido nas duas larguras (303 e 144 px); Escape devolveu foco. Medição intermediária durante fechamento do popup ainda estava com scroll lock/foco em transição; a revisão final aguardou a condição de foco, sem sleep fixo.
- Descartar retirou manifesto/prévia e devolveu foco ao preparo. Limpar retirou o painel. Arquivo fictício pequeno repetiu verificação de responsividade/foco.
- `Control++` não alterou innerWidth/devicePixelRatio no MCP. Reflow de 390 para 195 CSS px equivale à largura útil de 200%, **sem confirmar zoom nativo real**. Leitor de tela, Edge/Firefox e auditoria WCAG completa não executados nesta change. Não há alegação de conformidade total.

## Skills consultadas e regras aplicadas

Tecnologia primeiro:

- **JavaScript Pro / Browser APIs:** ESM, parâmetros sem mutação, erro/cancelamento explícitos, Worker encerrado e recursos de Blob/Object URL liberados. ZIP síncrono roda somente no Worker; ArrayBuffer é transferido ao resultado.
- **React State Management:** estado local no hook/componente proprietário, projeções derivadas e snapshot invalidado por revisão/configuração; sem store global.
- **shadcn:** Input/Field/FieldDescription com aria-invalid, Table, Checkbox, Button, Alert e Pagination existentes; variantes/tokens, SelectGroup e IDs próprios nas prévias.
- **Playwright Best Practices:** locators por papel/nome, assertions/condições com auto-wait, controle de carregamento do Worker por Promise/route e downloads extraídos para conferir resultado. Sem sleeps fixos nos novos testes.
- **Clean Code:** funções/nomeação por responsabilidade, extração da tabela, seletores e ciclo da cópia em vez de ampliar o componente central; serialização e download compartilhados com consumidores concretos. Avaliação qualitativa 9/10: complexidade distribuída em módulos específicos e verificada; acabamento visual completo segue na change dedicada.
- **SOLID:** política de faixas/projeção independente de React/fflate; transporte/ZIP e apresentação separados; contratos mantidos nos pontos de integração.
- **Separation of Concerns:** separar orquestração e cálculo antes de estruturar novos arquivos; pai compõe etapas, hook cuida do ciclo de estado, tabela da paginação.
- **Better Writing:** quantidade em registros de dados, cabeçalho excluído, sugestão sem promessa ERP, proteção/limites explícitos e falhas com próxima ação. Download é solicitado, sem afirmar salvamento.
- **Accessibility:** nomes distintos de tabelas/paginações, rótulos e descrição de erro, foco ao conferir lote e retornar, anúncios de estado e comparação com clientWidth.
- **OpenSpec Propose/Apply:** artefatos antes de implementar, decisão adicional registrada para a refatoração solicitada e tarefas com critérios verificáveis.

## Candidatas comparadas, consultas e decisões

JavaScript Pro cobre mecanismo e recursos; React State Management cobre estado/snapshot. As duas foram usadas, junto à arquitetura antes do plano. `frontend-design` foi dispensada nesta change funcional e permanece reservada à identidade visual antes do deploy. Não foi criada abstração genérica de fluxo de exportação; serialização/download foram compartilhados por já terem consumidores reais.

Não há skill específica de fflate no catálogo. A consulta Context7 respondeu com documentação oficial **0.8.3**, incluindo `zipSync`, nível 0 e tipos/transferência. A recomendação geral por ZIP assíncrono foi considerada: nesta implementação, arquivos são armazenados sem compressão em Worker próprio, evitando Workers adicionais por arquivo. [fflate — documentação oficial](https://github.com/101arrowz/fflate/tree/v0.8.3).

A extração do hook expôs uma restrição do linter de refs: acesso de um callback de ref por propriedade contaminava a análise do modelo inteiro usado no render. Callback ref separado do objeto de estado e acesso ao DOM apenas nas ações resolveram sem suprimir regra. Context7 confirmou a [orientação React de refs](https://react.dev/reference/eslint-plugin-react-hooks/lints/refs); não há índice 19.3.1, então a documentação atual foi servida e aplicada junto ao build/linter instalados.

Todas as skills selecionadas trouxeram regras úteis; documentação complementar respondeu à API específica. A sugestão de Jest da skill JavaScript cede ao Vitest definido no projeto. A autorização da proteção é preservada conforme requisito explícito de exportação, mesmo com recomendação genérica de desfazer para ações reversíveis.

## Limites e privacidade

Teto de 64 MiB para soma dos CSVs e ZIP final não é teto de pico de memória: matrizes/codificações/ZIP coexistem no Worker. Cabeçalhos repetidos podem atingir teto; orientar tamanho de lote maior ou arquivo menor. Falha nunca inicia download parcial. Nomes são gerados pela aplicação, sem caminhos, nomes de arquivo importados ou dados do usuário.

Mesmo tratamento de proteção com apóstrofo da exportação integral, incluindo sinais ASCII/fullwidth e controles, com prévia e autorização; não existe promessa universal para todos os programas/destinos. Só valores da aba XLSX aberta entram. CSV integral e relatório continuam separados. Nenhuma mudança em SEO/schema, conteúdo público, CSP ou hospedagem. Cloudflare, identidade visual antes do deploy e etapas seguintes permanecem no roadmap.
