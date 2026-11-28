# Verificação — identidade visual frontend

Entrega local em 28/11/2026. Direção visual delegada pelo responsável, que pediu identidade própria, logo e acabamento bonito. Navegador MCP mantido aberto ao final para inspeção. Implementação aprovada pelo responsável; fechamento registrado abaixo. Publicação permanece na etapa seguinte.

## Resultado e fronteiras

- Logo geométrico autoral de linhas em fluxo, reutilizado em cabeçalho/rodapé; favicon SVG correspondente. Favicon provisório removido.
- Manrope variável local, licença OFL preservada. Fonte obtida do repositório oficial Google Fonts: `google/fonts`, `ofl/manrope/Manrope[wght].ttf` e `OFL.txt`.
- Tokens semânticos de tinta, azul de ação, lima e papel claro; componentes shadcn/Base UI existentes preservados. Card e Button ajustados no sistema, sem recriar controles.
- Hero editorial, amostra explicitamente fictícia em Table shadcn, ações reais de arquivo/exemplo e sequência abrir/revisar/exportar. Sem métricas, depoimentos ou compatibilidade inventada.
- Link de salto, navegação nomeada, headings claros, estados existentes e instruções operacionais limitadas a 75ch. Controles e tabelas mantêm largura de trabalho.
- `Brand` e `LandingHero` isolam marca/apresentação; domínio, Workers e fluxos de dados não foram alterados. Nenhuma dependência nova, API, analytics ou relaxamento de CSP.
- `PRODUCT.md`, `DESIGN.md` e `.impeccable/design.json` documentam contexto, sistema e tokens; README e roadmap atualizados. Capturas/sessões temporárias ficam ignoradas pelo Git.

## Verificações executadas

- Vitest: **190 testes em 21 arquivos passaram**.
- Playwright Chromium, build de produção com `next start`: **65 testes passaram** na rodada completa final. Abrangem CSV/XLSX, 20.000 registros, cancelamento, validação, edição/undo, correção em lote, relatório, CSV integral, ZIP e contato premium.
- Dois cenários novos verificam assets locais, fonte carregada, favicon SVG, salto por teclado, destinos reais, demonstração, axe, movimento reduzido e larguras 1440/390/195/180. Esses dois passaram novamente após remover o favicon provisório.
- Locators antigos de tabela foram limitados à região de importação ou demonstração; a nova amostra pública não deve alterar o significado das verificações de dados importados. Não foram reduzidas as asserções de preservação ou quantidade.
- ESLint, TypeScript, Prettier e build passaram. A rota `/` e `/icon.svg` continuam estáticas.
- OpenSpec estrito aprovou a change. Configuração Playwright temporária de produção removida após uso.

## Revisão MCP

Capturas locais em `.impeccable/review/`: `desktop.png`, `mobile.png`, `reflow.png`, `app-desktop.png`, `app-mobile.png`, `select-mobile.png`, `select-reflow.png`. Inspecionadas pelo agente principal e por revisor independente.

- Larguras úteis/scroll do shell: 1425/1425, 375/375 e 180/180 pixels em viewports 1440, 390 e 195. Uma quebra extrema do título foi corrigida antes da revisão final.
- CSV fictício de dois registros aberto; quatro campos mapeados; SKU alterado de `0012` para `0013` na cópia. Select aberto em mobile/reflow com superfície opaca e opções legíveis. Tabelas com rolagem interna.
- Nenhuma requisição externa ou diferente de GET durante o fluxo interativo observado; localStorage/sessionStorage vazios. Console sem erros/avisos.
- Fonte Manrope confirmada carregada. Favicon SVG responde pela própria origem. Metadata factual mantida; nenhum Product/Offer/preço ou JSON-LD especulativo adicionado. Canonical continua condicionado ao domínio configurado.
- Foco, Enter, link de salto e movimento reduzido cobertos pelos testes. Axe WCAG A/AA não reportou violações nos cenários executados; isso não comprova conformidade integral.

## Performance e limites

Em uma navegação local aquecida de produção, FCP e entrada LCP observados foram 80ms; heap reportado pelo Chromium: 12.821.100 bytes usados e 15.577.064 bytes totais. Fonte: 164.700 bytes em disco, 68.860 bytes codificados na observação de rede. Esses valores descrevem uma única execução local, sem throttling, e não medem experiência de campo ou garantem Core Web Vitals. INP e pico de memória em arquivos grandes não foram medidos nesta change visual; os fluxos grandes existentes permanecem cobertos funcionalmente.

`Control++` no MCP não alterou viewport nem devicePixelRatio. Reflow foi verificado, mas zoom nativo real de 200% não foi comprovado. Leitor de tela real, zoom do sistema e navegadores além de Chromium não foram auditados. Nenhum envio de e-mail, eficácia antispam ou publicação Cloudflare foi testado; a decisão de manter contato público continua registrada.

## Revisão visual independente

O revisor examinou as sete capturas, contexto e código. Encontrou um ajuste material: explicações operacionais longas no desktop. A regra de 75ch foi aplicada à área de trabalho; recaptura mostrou os três textos apontados com largura de 640,5px. No retorno, o revisor marcou o achado **resolved** e disposição **ship quanto à revisão visual**, limitado à captura e inspeção do CSS. Esse retorno não é uma nova auditoria de interação ou conformidade.

## Skills consultadas e regras aplicadas

Tecnologia primeiro:

- **Next.js Best Practices:** páginas públicas server; `next/font/local` com swap, fonte versionada e favicon por convenção `icon.svg`. Guias da versão instalada de Server Components, fontes e ícones lidos antes do código.
- **shadcn:** composição real de Table, Card, Badge, Button e Field; variantes e tokens semânticos. CLI confirmou Base UI/base-nova e documentação de Button/Card/Badge/Table/Field.
- **Context7 Tailwind CSS:** `@theme inline` para aliases de custom properties, fonte e cores. Versão 4.3.5 não estava indexada; Context7 forneceu documentação atual e a compatibilidade foi confirmada no build instalado.
- **CSS Expert**, na revisão/documentação delegada: propriedades customizadas como fonte de tokens, composição responsiva e separação entre largura de texto e de tabelas.
- **Playwright Best Practices:** locators semânticos com escopo de região, assertions com auto-wait, dados fictícios e teste de comportamento. Sem testes unitários que espelham CSS ou assets estáticos.

Qualidade e arquitetura:

- **Frontend Design:** direção derivada do trabalho de planilhas, paleta/tipo/composição deliberadas e prova visual factual no primeiro viewport.
- **Impeccable:** separar landing de persuasão e área de operação, inspecionar capturas, limitar medida e conduzir revisão/documentação independentes.
- **Accessibility:** salto, nomes, foco, headings, contraste, movimento reduzido e contenção de tabelas; limites de automação declarados.
- **Better Writing:** ações com verbos e destinos claros; exemplos fictícios, privacidade e limites descritos sem alegações de certificação.
- **Clean Code / SOLID / Separation of Concerns:** marca e hero com responsabilidade própria; página compõe conteúdo e não assume regras de revisão.
- **OpenSpec Propose / Apply:** artefatos antes da implementação, tarefas ligadas a requisitos e evidências de conclusão.

## Candidatas comparadas e descartadas

- `better-layout`, `better-colors`, `better-typography`: especializadas úteis, mas Frontend Design/Impeccable forneceram direção e critérios concretos para esta reformulação completa.
- `better-ui` e `design-taste-frontend`: alternativas de direção não acumuladas; o sistema escolhido usa contexto do produto, composição shadcn e revisão independente.
- `responsive-design`: revisor preferiu CSS Expert e craft-floor, que cobriram composição e medida no mesmo escopo.
- `create-readme`: documenter preferiu Documentation and ADRs para registrar decisões duráveis; README recebeu apenas a apresentação do sistema resultante.

## Consultas ou ferramentas sem resposta suficiente

Nenhuma skill de tecnologia foi contada sem regra aplicável. O motor de contexto Impeccable falhou inicialmente por falta de binário/cache; o contexto existente foi lido diretamente e o motor foi instalado no cache temporário com acesso autorizado. Concept-seed executado; primeira consulta sem rede foi repetida com rede, obtendo catálogo. O usuário delegou a escolha, por isso não houve nova rodada de aprovação de estética. A implementação foi conduzida por código, sem comp aprovado.

Detector de arquivos: quatro arquivos, nenhuma ocorrência, mas somente regex. Detector de página não completou (`Protocol error: connection closed`); não é registrado como auditoria aprovada. A cobertura visual/contraste vem das capturas, revisão independente e axe, com os limites acima. A documentação independente validou JSON, referências de tokens, cores contra CSS e formato sem presumir que o CLI remoto indisponível tenha validado a apresentação.

## Fechamento aprovado

Após aprovação visual do responsável, `openspec archive identidade-visual-frontend --yes` sincronizou quatro requisitos em `openspec/specs/visual-identity/spec.md` e arquivou a change em `2026-11-28-identidade-visual-frontend`. Roadmap atualizado para a última etapa prevista, `preparacao-publicacao`. Navegador MCP e servidor local mantidos disponíveis para inspeção.

Skills de fechamento: **Git Workflow**, commit convencional e push sem reescrita de histórico; **OpenSpec Archive Change**, conferência de tarefas/artefatos e sincronização antes do arquivo. A sincronização nativa do CLI foi mantida, pois a incompatibilidade da skill global de sync com este CLI já havia sido identificada no fechamento anterior. Não houve nova alteração de código após a verificação funcional.
