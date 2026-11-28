## Context

O responsável delegou a direção visual sem referência obrigatória. O shell atual é provisório, creme/verde e tipografia de sistema. A aplicação já possui controles e fluxos completos: substituir sua apresentação sem acoplar identidade a parsing, validação ou exportação. O navegador MCP deve permanecer aberto ao final, conforme pedido explícito.

## Goals / Non-Goals

**Goals:** marca reconhecível; abertura com prova visual do trabalho real; hierarquia consistente da landing à revisão; teclado, foco, contraste e reflow preservados.

**Non-Goals:** backend, deploy, coleta de dados, novos recursos de domínio, envio de e-mail, garantias de ERP ou conformidade não auditada.

## Decisions

### Direção visual

Mecanismo: transformar revisão de linhas/colunas em uma sequência local compreensível, com alterações deliberadas. Público: lojistas conferindo cadastros e preparando arquivos durante o trabalho. Luz clara e leitura longa orientam a superfície.

Sete referências consideradas, por afinidade: ficha de expedição (azul/verde e faixas de destino); provas de gráfica (preto/laranja e anotações); etiquetas de estoque (papel/lima e tipografia funcional); catálogo de mercadorias (azul profundo, papel claro e grade editorial); mapa de distribuição (vinho e linhas conectadas); caderno de conferência (grafite e rubricas); sinalização de armazém (vermelho e grandes zonas). Cada uma pode sustentar navegação, dados e estados; a quarta foi atribuída pelo concept-seed `seed:4f222211c12c148c` e é a escolhida dentro da liberdade delegada.

Alternativas do catálogo Impeccable: filme processado e nuvem iridescente perdem identificação e clareza para este público; sinalização noturna perde legibilidade diurna; casa modular Rietveld é competitiva pela separação das áreas, mas menos ligada ao trabalho; painel de voo e sala social virtual trazem metáforas inadequadas. A direção incorpora somente a disciplina de hierarquia, zonas e contraste, sem copiar seus motivos. O catálogo visual de mercadorias prevalece.

Paleta: tinta `#172B4D`, ação `#254EDB`, papel `#F5F6F8`, superfície `#FFFFFF`, destaque `#D6F36A`, texto secundário `#536078`. Tokens semânticos em CSS; lima comunica contexto local/destaque e não substitui texto ou estado. Destrutivo mantém função própria. Manrope variável local, licença OFL, para interface e títulos; monoespaçada somente para códigos/dados.

Composição escolhida: cabeçalho com marca e destinos; título editorial amplo; explicação e ações; faixa de processo e planilha fictícia de largura total. Evitar hero com cartão genérico lateral, métricas inventadas, brilhos e gradientes. A área de trabalho usa o mesmo alinhamento, títulos claros e dados tabulares. Estrutura alternativa dividida foi descartada por repetir o shell provisório. Cores isoladas e ornamentos não substituem prova do produto.

```text
marca                           exemplo / preparar
título editorial amplo
explicação                 abrir arquivo / exemplo
abrir > revisar > exportar
planilha fictícia com linhas e apontamentos
demonstração funcional
área de arquivo e revisão
contato futuro / privacidade / rodapé
```

### Estrutura e fronteiras

- `src/components/brand.tsx`: composição estática de símbolo local e nome; reutilizada em cabeçalho/rodapé.
- `src/components/landing-hero.tsx`: apresentação e amostra fictícia explícita com Table, Badge e Button shadcn. Nenhum cálculo/estado de revisão.
- `src/app/page.tsx`: compõe navegação, hero e seções existentes. Link para conteúdo principal e destinos de navegação preservam semântica nativa.
- `src/app/globals.css` e componentes `ui`: tokens e variantes locais, sem alterar APIs de controle. Não sobrescrever cores individuais em chamadas.
- `src/app/fonts/`: Manrope e licença; `next/font/local` com swap. Sem dependência runtime, script de fonte ou requisição externa.
- `public/brand/` e `src/app/icon.svg`: geometria autoral de linhas em fluxo, logo vetorial e favicon em tamanho pequeno. Sem SVG vindo do usuário, script ou recurso remoto.
- `DESIGN.md`, `PRODUCT.md` e `.impeccable/design.json`: decisões duráveis e tokens. Não mover/refatorar domínio por motivo visual.

### Acessibilidade e comportamento

WCAG 2.2 AA como alvo: nomes/landmarks/headings, foco visível, link de salto, contraste medido por axe, motion reduzido e reflow de 195 a 1440 pixels. Tabelas conservam rolagem interna. Conteúdo real longo, Select aberto e dados editáveis entram na revisão MCP. Tipografia local dimensiona sem largura mínima rígida. Nenhum fake upload ou controle inerte na amostra; a demonstração é identificada.

### Conteúdo, segurança, SEO e performance

Preservar dados/limites, mensagens operacionais e fluxos de confirmação/undo. Atualizar apenas apresentação factual; sem testemunhos, contagens de clientes ou certificação. Metadados atuais continuam factuais, favicon passa a usar a marca; canonical continua condicionado ao domínio. Nenhum JSON-LD especulativo. SVG autoral estático e fonte local não exigem relaxar CSP. Medir build e arquivos estáticos, rede, observações locais de renderização e heap quando disponível; não transformar medições locais em promessa de Core Web Vitals. A nova apresentação pública continua server; Workers e carregamento XLSX sob demanda permanecem.

## Risks / Trade-offs

- Tokens globais afetam todos os controles: rodar suíte inteira e conferir Select, tabelas, importação, edição e exportação.
- Fonte altera quebras: testar nomes compridos, mobile/reflow, estados vazios e completos; fallback swap evita texto invisível.
- Contraste de lima: usá-lo com tinta escura; não texto branco.
- Motor Impeccable inicialmente indisponível no sandbox: instalado em cache temporário com acesso autorizado; concept-seed executado. O usuário delegou a decisão, dispensando nova rodada de escolha. Implementação conduzida por código e revisão de screenshots; não há comp aprovado para alegar fidelidade a uma imagem.
- Zoom nativo pode não funcionar pelo teclado MCP: registrar evidência e limitação, sem confundir viewport estreito com zoom real.

## Migration Plan

Entrega local reversível por Git. Sem migração de dados ou infraestrutura. Publicação permanece na change seguinte; arquivamento/commit/push aguardam o fluxo habitual do responsável.
