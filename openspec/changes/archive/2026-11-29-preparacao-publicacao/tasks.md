## 1. Artefato e hospedagem

- [x] 1.1 Configurar exportação Next e política HTTP compartilhada; gerar hashes de scripts e `_headers` com limite validado (`Artefato estático`/`Política HTTP`); skills: Next.js Best Practices, Secure Headers CSP Builder, Cloudflare, Clean Code, SOLID, Separation of Concerns.
- [x] 1.2 Adicionar CLI oficial/configuração assets-only, preview Miniflare e comandos separados de build/dry-run/deploy (`Preparar sem conta`/`Rotas e assets`); skills: Cloudflare, cf-cli, Clean Code; Context7 Miniflare e documentação oficial.
- [x] 1.3 Validar origem pública opcional e documentar ambiente sem domínio inventado (`URL pública`); skills: Next.js Best Practices, Better Writing, Clean Code.

## 2. Verificação e operação

- [x] 2.1 Testar política/URL, headers reais, CSP por hash, 404, cache e MIME; rodar fluxos E2E críticos no preview estático (`Política HTTP`/`Rotas e assets`); skills: Playwright Best Practices, Secure Headers CSP Builder.
- [x] 2.2 Revisar Chromium, Firefox e WebKit disponíveis, MCP, acessibilidade/reflow e performance local; registrar limites (`Entrega e limites`); skills: Playwright Best Practices, Accessibility.
- [x] 2.3 Conferir build, lint, tipos, formato, unitários, dependências e OpenSpec estrito; validar pacote com dry-run sem publicação (`Preparar entrega`); skills: Cloudflare, cf-cli, OpenSpec Apply.
- [x] 2.4 Documentar publicação/rollback, decisões e pendência de conta/URL remota; atualizar README/roadmap (`Release e limites`); skills: Better Writing, OpenSpec Apply.
