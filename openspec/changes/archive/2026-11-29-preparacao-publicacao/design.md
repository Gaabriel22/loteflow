## Context

MVP estático/local aprovado. Next 16.4.6, Node 24, sem API ou runtime de servidor necessário. Headers atuais estão em `next.config.ts`, que não os entrega na exportação estática. O responsável não tem domínio. CLI Cloudflare não está autenticado; preparação e dry-run independem disso. Publicar ou gerar preview remoto exige etapa operacional posterior, com conta e URL reais.

## Goals / Non-Goals

**Goals:** artefato reproduzível em `out/`, headers efetivos em Workers Static Assets, preview local no runtime Cloudflare, testes contra esse artefato, URL pública validada e procedimento de release/rollback.

**Non-Goals:** publicar automaticamente, comprar domínio, criar conta temporária, alterar aplicação para SSR, adicionar backend, logs de planilhas ou analytics.

## Decisions

- `next.config.ts`: `output: export`, assets locais sem otimizador remoto e headers apenas no desenvolvimento. Validar compatibilidade de Cache Components/Partial Prefetching no build instalado; desativar na exportação se o Next rejeitar explicitamente.
- `config/security-headers.mjs`: única política HTTP usada pelo desenvolvimento e gerador de headers. Módulo ESM executável por Node e importável pelo Next, sem compilador adicional. Produção permite apenas origem própria, estilos inline necessários ao Base UI e Workers/blob já usados. Hashes SHA-256 dos scripts inline estáticos substituem `unsafe-inline` de scripts no artefato publicado; nenhum `unsafe-eval` em produção. Não adotar X-XSS-Protection legado nem HSTS com includeSubDomains/preload sem domínio e decisão operacional.
- `scripts/prepare-static-output.mjs`: depois do Next, ler somente HTML gerado, calcular hashes e produzir `out/_headers`. Cabeçalho dentro do limite de 2.000 caracteres por linha da Cloudflare; falhar em vez de publicar política truncada. Cache imutável somente em `/_next/static/*`; HTML e arquivos de nome estável usam revalidação. `_headers` não é conteúdo público. Sem injetar células ou dados pessoais no build.
- `cloudflare.config.ts`: configuração oficial `cf/config`, nome `loteflow`, data de compatibilidade atual, `workersDev` habilitado, assets com 404 real e HTML canônico. Sem entrypoint, bindings ou observabilidade da aplicação. `cf deploy ./out --dry-run` valida a pasta pronta; deploy fica em comando separado. CLI `cf` 1.0.0-rc.6 confirmado como release atual oficial, fixado no lockfile. Skill local ainda chama o CLI de beta; documentação/registro atuais prevalecem para versão e formato.
- `scripts/preview-static.mjs`: servir a pasta no Miniflare oficial, usando a versão compatível com o CLI. O `cf dev` delega ao framework e não oferece servidor direto de pasta pré-construída. Usar API local do mesmo runtime evita instalar Wrangler ou simular `_headers` em servidor HTTP próprio. Preview não precisa de conta nem publica. Configuração do roteamento replica os valores declarados para produção; testes verificam o contrato real.
- `src/lib/site-url.ts`: aceitar somente origem HTTPS pública, sem credenciais, query, fragmento ou caminho. Variável opcional `NEXT_PUBLIC_SITE_URL` continua de build; sem valor, não inventar canonical/sitemap. Após descobrir o endereço workers.dev real, rebuild com a origem definitiva. Tokens Cloudflare nunca usam prefixo NEXT_PUBLIC.
- `playwright.static.config.ts`: mesma suíte funcional contra Miniflare, mais headers/CSP/cache/404/MIME/SEO. Cobertura crítica em Chromium, Firefox e WebKit quando binários puderem ser instalados; diferenças reais documentadas. MCP como revisão complementar, sem substituir suíte.
- `docs/PUBLICACAO.md` e `.env.example`: instruções de ambiente, build, preview, dry-run, login, deploy, validação do destino e rollback. Nenhum segredo versionado. README e roadmap distinguem preparação concluída de publicação remota pendente.

## Estrutura e qualidade

Configuração HTTP separada de geração de arquivo e servidor de preview. Cada script tem uma finalidade; nenhuma mudança de domínio/parser/Worker para acomodar hospedagem. Testes de política/URL cobrem invariantes e entradas inválidas; E2E testa entrega, hidratação, Workers e downloads com os headers aplicados. Dependências de desenvolvimento: CLI oficial e runtime local, com versões compatíveis, licença/scripts/audit conferidos.

## Risks / Trade-offs

- O runner Playwright permanece estável em 1.65.1, com `playwright-core` fixado na mesma versão para compatibilidade com axe. Somente o executável Firefox vem de `playwright-firefox` 1.66.0-alpha-2026-11-11: o binário corrigido evita a falha de `ariaLabelledByElements` documentada em https://github.com/microsoft/playwright/issues/44135. Nenhuma regra axe foi desabilitada. Essa dependência temporária deve sair quando o Firefox corrigido entrar no runner estável.
- O pacote usa ESM para carregar a configuração oficial Cloudflare. Os testes importam PapaParse pelo export default compatível com CommonJS. Âncoras do cabeçalho declaram `tabIndex={0}` para manter navegação por Tab no WebKit, sem alterar a ordem natural.

- CSP por hash depende do HTML final: calcular depois do build e testar hidratação/download. Não editar `out/` depois de preparar headers.
- Runtime local não é o destino remoto: documentar que TLS, URL/account, headers/cache remotos e release não foram comprovados antes de login/deploy.
- Nome do Worker pode existir na conta: confirmar destino real antes da primeira publicação, sem sobrescrever recurso desconhecido.
- Sem domínio/conta não existe canonical definitivo; preservar ausência factual até a URL real ser definida.
- Headers de plataforma podem diferir em preview; testar valores efetivos, não só o texto do arquivo. Não adicionar backend para contornar hospedagem.
- Registrar métricas locais de Lighthouse/rede/renderização sem tratá-las como garantia de Core Web Vitals ou conformidade total. Zoom real e leitores de tela têm limites explícitos.

## Migration Plan

Build/preview/dry-run primeiro. Após revisão do responsável, autenticar CLI e confirmar Worker/conta; publicar versão, obter URL real, rebuild com `NEXT_PUBLIC_SITE_URL` e validar destino. Guardar identificador da versão anterior para rollback via CLI/documentação vigentes. Nenhuma migração de dados: arquivos continuam somente no navegador.
