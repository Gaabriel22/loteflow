## Why

O MVP e sua identidade estão aprovados, mas o build ainda depende de `next start` e os headers existem somente no servidor Next. É necessário preparar um artefato estático verificável para Cloudflare, preservando processamento local, segurança e operação antes de tornar a página pública.

## What Changes

- Preparar exportação estática compatível com o Next instalado e distribuição em Workers Static Assets, sem backend/adaptador de SSR.
- Configurar CLI oficial Cloudflare versionado, preview e validação sem publicação automática.
- Aplicar headers/CSP e cache de assets no destino estático, com uma política centralizada.
- Validar metadados/URL pública, 404, MIME, Workers e fluxos críticos no artefato de publicação.
- Executar revisão automatizada e MCP, registrar limites e documentar operação, publicação e rollback.

O responsável não possui domínio personalizado. A URL pública só será fixada quando o endereço real da conta Cloudflare for conhecido. Publicação remota e autenticação ficam como etapa operacional explícita após a preparação revisável. Sem compra de domínio, banco, autenticação da aplicação, analytics ou alteração de regras de ERP.

## Capabilities

### New Capabilities

- `publication-readiness`: build estático, configuração Cloudflare, política de headers/cache, preview, verificações e procedimento de publicação/rollback.

### Modified Capabilities

Nenhuma regra funcional de importação, revisão ou exportação é alterada.

## Impact

Next config, scripts npm, configuração Cloudflare, política HTTP compartilhada, geração de `_headers`, URL pública e documentação. Dependências apenas de desenvolvimento necessárias ao CLI/preview. Testes existentes executados contra artefato estático; casos adicionais de segurança, roteamento e metadata. Publicação é separada de build/dry-run e não ocorre por testes ou scripts de verificação.
