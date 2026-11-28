## Why

O MVP funcional ainda usa uma apresentação provisória, sem logo ou hierarquia visual consistente entre landing e revisão. Lojistas precisam reconhecer o LoteFlow e encontrar as ações de preparar planilhas em uma interface clara, acessível e agradável antes da publicação.

## What Changes

- Criar identidade visual própria, logo vetorial e favicon coerente.
- Definir tokens semânticos de cor, tipografia local e ritmo de layout, mantendo shadcn/Tailwind.
- Reformular landing com demonstração visual factual, navegação para exemplo/importação e privacidade explícita.
- Refinar cabeçalhos, área de arquivo, tabelas, controles e estados existentes sem alterar regras ou dados.
- Documentar identidade e verificar visual, teclado, contraste, reflow, fluxos, metadata, rede e performance local.

Fora de escopo: deploy, API, autenticação, analytics, cobrança, novas regras de ERP ou alteração silenciosa de planilhas.

## Capabilities

### New Capabilities

- `visual-identity`: marca, sistema visual e composição responsiva da página e área de trabalho, com preservação dos contratos funcionais.

### Modified Capabilities

Nenhuma. Fluxos e regras existentes permanecem nos contratos atuais.

## Impact

Shell público, CSS global, componentes shadcn locais, apresentação de importação/demonstração/revisão, assets de marca e fonte licenciada local. Novos módulos somente para marca e hero estáticos; nenhuma dependência de runtime ou chamada externa para fontes. Testes Playwright existentes e cenários visuais/acessíveis complementares. Roadmap e documentação de identidade atualizados.
