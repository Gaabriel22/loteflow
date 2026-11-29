# publication-readiness Specification

## Purpose
Definir a preparação e verificação do artefato estático do LoteFlow para Workers Static Assets, preservando processamento local das planilhas e separando validação local de publicação remota.

## Requirements
### Requirement: Gerar artefato estático independente de servidor Next

O build MUST gerar HTML, CSS, JavaScript, fonte, ícone e Workers em `out/`, sem backend, SSR ou envio de planilhas. O projeto MUST fornecer preview local e validação de publicação sem upload automático. Versões das ferramentas MUST estar fixadas no lockfile.

#### Scenario: Preparar entrega sem conta
- **WHEN** a pessoa executa build, preview e dry-run sem autenticação Cloudflare
- **THEN** consegue revisar o artefato local e validar sua configuração sem criar recurso remoto

### Requirement: Aplicar política HTTP na hospedagem estática

A saída MUST incluir `_headers` válido para Workers Static Assets, com CSP, bloqueio de framing, nosniff, política de referência e permissões restritas. Produção MUST NOT permitir unsafe-eval ou dependência de fonte/rede externa. Scripts inline necessários MUST ser autorizados por hashes do HTML gerado. Cache imutável MUST limitar-se aos assets com nomes de build; conteúdo de nome estável MUST poder ser revalidado.

#### Scenario: Carregar e operar com CSP
- **WHEN** o navegador abre a saída estática, importa CSV/XLSX e exporta dados
- **THEN** hidratação, parsing, validação, cancelamento e downloads funcionam com headers aplicados e sem transmissão dos arquivos

#### Scenario: Bloquear script inline não autorizado
- **WHEN** um script inline ausente dos hashes tenta executar na página de produção
- **THEN** a CSP bloqueia sua execução sem liberar unsafe-inline para scripts

### Requirement: Entregar rotas e assets com comportamento correto

A hospedagem MUST servir HTML, JavaScript de Workers, CSS, fonte e ícone com MIME apropriado, sem fallback HTML para asset inexistente. URL desconhecida MUST retornar 404 real. O arquivo `_headers` MUST NOT ser exposto como conteúdo público. A configuração MUST preservar toda a aplicação no mesmo domínio/origem.

#### Scenario: Solicitar recurso inexistente
- **WHEN** o navegador solicita uma rota ou chunk ausente
- **THEN** recebe status 404, sem resposta 200 da página inicial mascarando o erro

### Requirement: Configurar URL pública sem inventar domínio

O build MUST aceitar origem HTTPS pública opcional para canonical, Open Graph e sitemap. Configuração inválida, com credenciais, protocolo inseguro, caminho, query ou fragmento MUST falhar com orientação. Sem origem definida MUST manter ausência de canonical/URLs de sitemap; o procedimento MUST explicar rebuild com o endereço workers.dev real após sua descoberta.

#### Scenario: Construir antes de conhecer a URL
- **WHEN** nenhuma origem pública foi definida
- **THEN** a página conserva metadata factual e não publica canonical de exemplo ou localhost

#### Scenario: Definir endereço real
- **WHEN** uma origem HTTPS válida é configurada no build
- **THEN** canonical e sitemap usam somente essa origem

### Requirement: Documentar release e limites verificados

A entrega MUST registrar checks, resultados, limitações e passos de login, confirmação de destino, deploy, verificação remota e rollback. Testes MUST usar dados fictícios. Preview local MUST NOT ser apresentado como publicação ou garantia de conformidade total. A publicação remota MUST ser separada da preparação e depender de conta/destino confirmados.

#### Scenario: Revisar antes da publicação
- **WHEN** o responsável consulta o procedimento após os testes locais
- **THEN** identifica o que foi comprovado, o que depende da conta/URL real e como publicar ou voltar à versão anterior
