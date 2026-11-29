# Verificação — preparação para publicação

Data: 29/11/2026. Escopo: artefato estático e preparação operacional; nenhuma publicação remota foi executada.

## Resultado

- Build Next.js concluído com exportação em `out/`; robots e sitemap estáticos. `_headers` gerado com quatro hashes SHA-256 de scripts inline, sem `unsafe-inline` de scripts nem `unsafe-eval` em produção.
- 209 testes unitários passaram em 22 arquivos. Os 19 casos novos cobrem origem pública, bytes dos hashes, restrições CSP e limites de cabeçalhos.
- 103 testes E2E passaram no preview Miniflare: 69 Chromium, 17 Firefox e 17 WebKit. Cobertura inclui importação, revisão, exportação, teclado, axe, reflow, CSP efetiva, MIME, cache e 404 real.
- Build com origem temporária de verificação confirmou canonical e sitemap. O ambiente foi restaurado e o artefato final foi reconstruído sem domínio: nenhuma origem pública foi inventada.
- `npm run deploy:check` passou sem autenticar, enviar assets ou criar recurso remoto. O pacote contém 53 arquivos de assets; `_headers` é configuração da plataforma.
- Typecheck, ESLint, Prettier, validação OpenSpec estrita e `git diff --check` passaram. Auditoria das 435 dependências retornou zero vulnerabilidades na instalação; isso não constitui garantia de ausência de falhas.

## Navegador e performance

Playwright MCP revisou o preview em 1440, 390 e 195 pixels, com arquivo fictício, mapeamento, Select, edição e navegação por teclado. Nenhum erro de console nem envio do conteúdo importado foi observado nos fluxos inspecionados. O navegador permanece aberto em `http://127.0.0.1:8787/`.

Lighthouse 13.6.0, execução local mobile com throttling simulado e CPU 4×: performance 96, acessibilidade 100, boas práticas 100 e SEO 100. LCP 783 ms, CLS 0 e TBT 224 ms. Relatório local em `.cloudflare/reports/lighthouse-mobile.json`, ignorado pelo Git. É uma medição de laboratório, sem CrUX/RUM ou INP de campo.

O reflow equivalente a ampliação foi testado. O comando de zoom do navegador MCP não alterou a escala observada; zoom nativo de 200% não foi comprovado. Não houve auditoria completa com leitor de tela nem certificação WCAG.

## Compatibilidade e segurança

- Cache Components/Partial Prefetching foram desabilitados porque a exportação das rotas de metadata exige `force-static`, incompatível com Cache Components na versão instalada.
- O Firefox do runner estável apresentou a regressão upstream de `ariaLabelledByElements`. A configuração usa o executável corrigido do pacote Firefox fixado, mantendo runner/core estáveis e todas as verificações axe. Referências: [issue 44135](https://github.com/microsoft/playwright/issues/44135) e [correção do binário](https://github.com/microsoft/playwright/pull/43982).
- Firefox exige execução fora do sandbox deste ambiente; o processo restrito falhava antes de abrir a página. A matriz final passou com essa execução autorizada.
- O teste de posicionamento do Select centraliza o gatilho antes de exigir abertura abaixo, garantindo espaço disponível sem contrariar o comportamento de colisão do componente.
- `workerd` teve seu script revisado e aprovado explicitamente. Download automático por postinstall de `playwright-firefox` permanece desabilitado; instalação dos binários usa comando explícito.
- Sem backend, coleta de planilhas, bindings ou observabilidade da aplicação. Cache imutável limitado a assets com nome versionado. Arquivos privados e rotas inexistentes retornaram 404 nos testes.

## Skills consultadas e regras aplicadas

Tecnologia primeiro:

- `cloudflare`: Workers Static Assets para site novo; saída estática atende sem adaptador SSR.
- `cf-cli`: consultar comandos reais e executar dry-run antes de escrita remota; separar build, preview e publicação.
- `nextjs-best-practices` e guias locais do Next.js instalado: validar exportação estática e opções incompatíveis na versão efetiva; metadata sem URL inventada.
- `javascript-ops`: imports ESM explícitos, operações assíncronas claras e política pura separada da escrita de arquivos.
- `secure-headers-csp-builder`: origens restritas, hashes de scripts, proteção de framing e teste dos headers efetivamente entregues.
- `playwright-best-practices`: locators semânticos, espera por assertions e pré-condição geométrica explícita, sem sleeps fixos.
- Context7 e fontes primárias: API Miniflare confrontada com os tipos da versão instalada; import default PapaParse; semântica de `scrollIntoView` para o teste.
- `clean-code`, `solid` e `separation-of-concerns`: política HTTP, gerador e servidor local possuem responsabilidades separadas; domínio e parsers não dependem da hospedagem.
- `accessibility`: ordem natural de foco, teclado, axe e reflow, com limites de evidência registrados.
- `better-writing`: instruções operacionais com próximos passos e distinção clara entre preparação e publicação.
- `core-web-vitals` e `performance`: medição antes de otimizar; separar laboratório de dados de campo.
- `openspec-propose` e `openspec-apply-change`: artefatos antes da implementação, tarefas vinculadas a requisitos e conclusão sustentada por verificações.

## Candidatas comparadas e descartadas

- Adaptadores SSR vinext/OpenNext: sem requisito de execução Next no servidor; exportação preserva a arquitetura local do MVP.
- Wrangler: projeto sem configuração legada; a skill Cloudflare orienta usar o CLI `cf` atual.
- Servidor HTTP próprio para preview: não provaria o tratamento de `_headers` pelo runtime Cloudflare; Miniflare foi escolhido.
- Coletor de relatórios CSP: exigiria endpoint e coleta fora do escopo. CSP é aplicada e testada localmente.
- HSTS com preload/includeSubDomains e X-XSS-Protection: domínio ainda indefinido e cabeçalho legado, respectivamente.

## Consultas que não responderam

- O exemplo inicial da documentação Miniflare não correspondia à API v5 instalada. A consulta seguinte aos tipos e ao código instalado esclareceu `workers/config/manifest`; o módulo técnico existe somente no preview local.
- A documentação de `legacyMode` do axe não resolveu o crash Firefox. As issues oficiais do Playwright identificaram a regressão e o binário corrigido. Nenhum contorno que reduzisse a auditoria permaneceu.

## Pendências operacionais

O usuário informou ter conectado Cloudflare por MCP. O servidor consta na configuração local, mas nenhuma ferramenta Cloudflare foi exposta nesta execução. Não foi possível consultar conta, Worker ou URL pelo MCP. Autenticação MCP e autenticação CLI são independentes; não se presume falha na conexão informada.

Preview remoto, confirmação da conta e de eventual Worker existente, URL real, rebuild com `NEXT_PUBLIC_SITE_URL`, TLS/headers/cache remotos e publicação continuam pendentes. O procedimento e rollback estão em `docs/PUBLICACAO.md`. Nenhum recurso desconhecido foi sobrescrito.

## Encerramento

Change sincronizada à spec `publication-readiness` e arquivada em `2026-11-29-preparacao-publicacao`, a pedido do responsável. O arquivamento integra o commit de preparação por amend; nenhuma publicação remota ou push foi executado.
