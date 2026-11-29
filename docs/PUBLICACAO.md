# Publicar o LoteFlow na Cloudflare

O LoteFlow usa **Workers Static Assets**, com arquivos gerados pelo Next.js em `out/`. Não há servidor Next, API, banco ou processamento de planilhas na Cloudflare. O navegador continua lendo e revisando os arquivos localmente.

## Publicação verificada

- Endereço de produção: **https://loteflow.gaabriel22.workers.dev/**.
- Primeira publicação: 29/11/2026, Worker `loteflow`, na conta conectada pelo MCP Cloudflare.
- Primeira versão: `d847ad12-574e-40d4-b226-f45e74a1ca79`, com 100% do tráfego no deployment `1f0b1e51-1c17-40fc-bd8d-4375d56a9dab`.
- Versão atual após incluir o arquivo de verificação do Google: `d7fabc55-e90e-4920-be14-bfda698dc00c`, com 100% do tráfego no deployment `f0a57cb6-a27d-4f88-a64a-4c65ed6a2688`. A primeira versão permanece como referência de rollback; ela não contém o arquivo Google.
- Build com `NEXT_PUBLIC_SITE_URL=https://loteflow.gaabriel22.workers.dev`; dry-run aprovado antes da publicação.
- 100 testes E2E passaram no endereço público: 68 Chromium, 16 Firefox e 16 WebKit. Incluem CSV/XLSX, revisão, cancelamento, relatórios, exportações, teclado, axe, reflow, CSP efetiva, MIME, cache e 404.
- O caso que exige ausência de domínio foi excluído da matriz remota, pois essa condição não representa produção. Canonical, sitemap e robots foram conferidos separadamente com a origem real.
- Playwright MCP confirmou HTTPS, hidratação da demonstração, ausência de overflow em 390 pixels e console sem erros ou avisos no fluxo observado. Não houve comprovação de zoom nativo de 200%, auditoria completa com leitor de tela ou medição de Core Web Vitals de campo.
- O arquivo fornecido pelo responsável, `/googlee8cdc4662d1521c5.html`, retornou 200 e o conteúdo exato de verificação após novo build e deploy. Isso comprova a entrega do arquivo, sem afirmar que a propriedade já foi validada no Google Search Console. Cinco testes adicionais passaram nessa versão: CSP/hidratação, 404, MIME/cache, importação CSV e fluxo XLSX com exportação.

A publicação usou a API oficial pela conexão MCP: registro de manifesto, upload com token temporário restrito aos assets e criação da versão com `_headers` na configuração. Nenhum token de conta foi copiado para o projeto. O artefato continua sem módulo de aplicação no servidor, bindings ou observabilidade habilitada.

Skills aplicadas: `cloudflare` para escolher Static Assets sem adaptador SSR; `cf-cli` para verificar o pacote por dry-run; `nextjs-best-practices` e guia local para gerar a página e metadata no build; `playwright-best-practices` para locators por papel e assertions com espera automática. `clean-code`, `solid` e `separation-of-concerns` orientaram separar upload temporário da aplicação. O CLI não autenticado foi usado somente no dry-run; as operações remotas usaram a conexão MCP disponível. Adaptadores SSR e conta temporária foram descartados porque o artefato é estático e a conta real está conectada. A busca inicial no MCP de documentação não trouxe resultados; a [documentação oficial de upload direto](https://developers.cloudflare.com/workers/static-assets/direct-upload/) e o schema da API forneceram o protocolo aplicado.

O comando CLI de deploy descrito abaixo permanece uma alternativa para futuras publicações e exige autenticação própria. Mantenha a origem pública no ambiente de cada novo build para não remover canonical e URLs do sitemap.

## Preparar e conferir

Use Node.js `^24.22.0` ou `^26.12.0` e npm 12.2.1. As ferramentas de desenvolvimento estão fixadas no lockfile: CLI oficial `cf` e Miniflare compatível. A aprovação do postinstall do `workerd` está restrita à versão revisada em `package.json`.

```powershell
npm ci
npm run lint
npm run typecheck
npm run format:check
npm test
npm run build
npm run preview
```

O preview abre em `http://127.0.0.1:8787/`. Em outro terminal:

```powershell
npm run test:browsers
npm run test:static -- --workers 4
$env:CF_SEND_TELEMETRY = 'false'
npm run deploy:check
```

`deploy:check` valida a pasta pronta sem upload. `preview` executa o runtime local da Cloudflare, com roteamento e `_headers`, sem conta. Ele não comprova TLS, cache distribuído, domínio ou entrega no ambiente remoto. `npm start` executa esse mesmo preview; `next start` não atende a exportação estática.

O `cf dev` delegaria ao framework. Para testar a pasta pré-construída, o projeto usa Miniflare diretamente. Seu módulo técnico de preview não é incluído na publicação. Não é necessário instalar Wrangler ou adaptar o Next para SSR.

O runner é o Playwright estável 1.65.1. O Firefox padrão desse release tem uma regressão de ARIA reflection que derruba o processo durante axe; o projeto usa somente o executável Firefox corrigido fornecido por `playwright-firefox@1.66.0-alpha-2026-11-11`, build 1578. Essa dependência temporária é exclusiva dos testes. Os comandos chamam o runner estável explicitamente; nenhuma regra axe ou semântica ARIA foi removida. Consulte [o diagnóstico confirmado pelo projeto Playwright](https://github.com/microsoft/playwright/issues/44135). Remova a exceção quando o runner estável incorporar esse build e a matriz passar sem override.

O instalador automático dessa dependência fica desativado no npm; `npm run test:browsers` instala os três executáveis fixados de forma explícita. Reinicie o preview após um novo build para testar a pasta atual.

## Headers e cache

O build executa `scripts/prepare-static-output.mjs` depois do Next. Ele lê os HTMLs gerados e grava `out/_headers` com a política de `config/security-headers.mjs`. Scripts inline necessários recebem hashes SHA-256; scripts arbitrários, `unsafe-inline` de scripts e `unsafe-eval` não são liberados. Estilos inline permanecem necessários aos componentes Base UI. Workers e URLs blob locais conservam as permissões necessárias.

O gerador falha se alguma linha ultrapassar 2.000 caracteres. Não altere HTML depois da geração dos hashes: faça outro build. Não copie somente o HTML ou publique uma pasta sem `_headers`.

Somente `/_next/static/*` recebe cache de um ano e `immutable`, pois os nomes incluem identificadores de build. HTML, marca e arquivos de nome estável conservam revalidação. Rotas ausentes retornam 404; não se usa fallback SPA com status 200 para chunks inexistentes.

Não há HSTS com `includeSubDomains`/`preload` configurado pelo projeto. Essa escolha precisa considerar o domínio definitivo e seus subdomínios. HTTPS é conferido no endereço remoto após publicação. Os headers do desenvolvimento Next não substituem `_headers` no destino estático.

## Conta e endereço público

A autenticação do MCP Cloudflare é independente da autenticação do CLI `cf`. Se o MCP já estiver conectado, use suas ferramentas carregadas para conferir conta e destino; não é necessário copiar tokens para o terminal. Os comandos abaixo descrevem a alternativa pelo CLI. Ter um MCP configurado não garante que suas ferramentas já estejam disponíveis na execução atual do agente.

O responsável ainda não possui domínio personalizado. O endereço público confirmado é `https://loteflow.gaabriel22.workers.dev`; use essa origem nos builds até que um domínio definitivo seja configurado.

Faça login no terminal local, sem compartilhar tokens ou códigos de autenticação em commits:

```powershell
npx cf auth login
npx cf auth whoami
```

Confira `authenticated: true` no resultado, a conta selecionada e o subdomínio workers.dev no painel Cloudflare. O comando pode retornar código de saída zero mesmo quando não há autenticação: leia o resultado. Antes da primeira publicação, confirme que `loteflow` não pertence a outro projeto nessa conta. Não use `--force` para sobrescrever um recurso desconhecido.

Depois de conhecer a origem real, configure-a **antes do build**:

```powershell
$env:NEXT_PUBLIC_SITE_URL = 'https://ENDERECO-REAL-CONFIRMADO'
npm run build
npm run deploy:check
```

Substitua o valor ilustrativo pela origem HTTPS real. São recusados protocolo HTTP, credenciais, porta não padrão, caminho, query, fragmento e endereços locais. Sem a variável, o build omite canonical e URLs do sitemap; não publica localhost ou domínio fictício. A variável é pública, não um segredo. Tokens Cloudflare jamais devem receber prefixo `NEXT_PUBLIC_`.

Se usar arquivos de ambiente, copie `.env.example` para `.env.local` e preencha somente o endereço público. O arquivo local é ignorado pelo Git. Variáveis e segredos do CLI têm regras próprias; consulte a documentação oficial antes de automatizar credenciais.

## Preview remoto e publicação

Após conectar a conta e confirmar o destino, um preview remoto pode ser criado com o artefato revisado:

```powershell
npx cf previews deploy ./out --preview-name revisao
```

Esse comando faz upload e cria um endereço acessível. Use somente a versão aprovada, sem arquivos reais de clientes no build. O preview remoto é separado do preview local e do dry-run. A URL exata será fornecida pelo CLI; não invente seu formato nem trate o preview como canonical de produção.

Para publicar o Worker configurado em `cloudflare.config.ts`:

```powershell
npm run deploy
```

`deploy` publica **a pasta já construída**; não executa um novo build. Faça build e dry-run sempre que código, ambiente ou configuração mudarem. Registre a URL, a conta e o identificador de versão retornados pelo CLI. Nenhum script de teste ou build executa deploy.

## Verificar o endereço publicado

- Abrir a página por HTTPS e conferir logo, fonte, hidratação e console.
- Conferir CSP, `nosniff`, framing, referência e permissões no HTML e assets. Os hashes devem corresponder ao build publicado.
- Confirmar MIME e cache de JavaScript, CSS, fonte, ícone e scripts de Worker realmente requisitados.
- Abrir rota e chunk inexistentes: ambos precisam retornar 404, sem página inicial com status 200.
- Conferir canonical, Open Graph, robots e sitemap com a origem real.
- Repetir CSV/XLSX fictícios, cancelamento, edição, relatório, CSV e ZIP em desktop/mobile. Arquivos não podem gerar POST ou requisição externa.
- Revisar teclado, Select aberto, reflow e zoom nativo de 200%. Testes automatizados não certificam conformidade total.
- Registrar o resultado remoto separadamente da evidência local. Não afirmar que um dry-run conferiu TLS ou cache na rede Cloudflare.

O contato premium continua exibindo o e-mail público por decisão do responsável. Isso pode atrair spam; esta preparação não implementa formulário protegido ou captura de contatos.

## Voltar à versão anterior

Antes de cada atualização, registre a versão que atende a produção. Para retornar, obtenha as versões/deployments no painel ou pelo CLI e confirme qual deve receber 100% do tráfego. O CLI atual oferece `cf workers deployments create` com estratégia `percentage`.

Crie um arquivo local `rollback.json` com o identificador **real** da versão anterior:

```json
[{ "version_id": "UUID-DA-VERSAO-ANTERIOR", "percentage": 100 }]
```

Revise a operação primeiro:

```powershell
npx cf workers deployments create --worker loteflow --strategy percentage --versions '@rollback.json' --dry-run
```

Somente depois de conferir conta, Worker e versão, execute o mesmo comando sem `--dry-run`. Não use flags de bypass de verificações. O projeto não possui banco ou migração de dados; ainda assim, confira headers, assets e fluxos após a reversão. O rollback remoto ainda depende de uma versão anterior existente e não foi executado durante a preparação local.

## Referências oficiais

- [CLI: desenvolver, validar e publicar pastas estáticas](https://developers.cloudflare.com/cf/projects/).
- [Configuração programática do Worker](https://developers.cloudflare.com/cf/projects/cloudflare-config/).
- [Headers de Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/headers/).
- [Roteamento HTML](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/).
- [Exportação estática do Next.js](https://nextjs.org/docs/app/guides/static-exports).

As versões instaladas, a ajuda do CLI e os tipos do Miniflare prevalecem sobre exemplos antigos. Reconfira a documentação quando atualizar ferramentas.
