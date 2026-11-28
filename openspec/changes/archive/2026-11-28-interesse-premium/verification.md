# Verificação — interesse premium

Verificação local em 28/11/2026, em build de produção. Endereço definido explicitamente pelo responsável: `gabrielvieira2205@gmail.com`.

## Resultado

- Seção na landing com Card/Button shadcn, proposta futura explícita e link nativo de contato. Sem plano pago, preço, data, cadastro ou confirmação de envio.
- URI `mailto:` com assunto/corpo fixos e parâmetros codificados. Arquivo, edição, identificadores e querystring não entram na mensagem.
- Endereço visível e copiável como alternativa quando não há aplicativo configurado. O envio depende da pessoa e de seu aplicativo; nenhum e-mail foi enviado na verificação.
- Sem API, coleta de contatos, analytics, dependência nova, armazenamento ou mudança de CSP. A rota `/` continua pré-renderizada como conteúdo estático. Não foram adicionados Product, Offer ou preço em dados estruturados.
- O responsável foi informado de que endereço público pode ser coletado por robôs e decidiu manter a solução por enquanto. Não há proteção antispam nesta entrega; reavaliação registrada no roadmap.

## Checks executados

- `npm.cmd run lint`: passou.
- `npm.cmd run format:check`: passou.
- `npm.cmd run typecheck`: passou.
- `npm.cmd run test`: 190 testes, 21 arquivos, passaram.
- `npm.cmd run build`: passou, incluindo TypeScript e geração estática.
- Playwright Chromium contra `next start` em `127.0.0.1:3800`: 63 testes passaram, incluindo três novos cenários de contato premium. Configuração temporária de produção removida após execução.
- `npx.cmd openspec validate interesse-premium --strict`: passou.
- Arquivamento: `npx.cmd openspec archive interesse-premium --yes` sincronizou os três requisitos na spec principal e arquivou a change em `2026-11-28-interesse-premium`. A validação final `npx.cmd openspec validate --all --strict` aprovou as 17 specs.

Os cenários novos verificam texto factual, destino e parâmetros do contato, nome/descrição acessíveis, foco e Enter, ausência de falsa confirmação, isolamento dos dados importados/editados, metadados, axe e reflow. O acionamento é interceptado apenas nos testes para impedir abertura de aplicativo externo. Nenhuma requisição externa ou diferente de GET foi observada nesses cenários.

## Revisão por Playwright MCP

Página de produção aberta e capturas inspecionadas visualmente em 1440, 390 e 195 pixels. Card, texto, endereço e botão permanecem dentro da largura disponível, com foco visível e quebra de texto. Larguras úteis/scroll observadas: 1425/1425, 375/375 e 180/180 pixels. O botão permanece acionável por Enter, sem executar envio real. Console: zero erros e avisos. LocalStorage e sessionStorage: zero entradas.

`Control++` não alterou viewport nem devicePixelRatio neste ambiente. Portanto, o reflow estreito foi verificado, mas zoom nativo real de 200% não foi comprovado. Axe e revisão por teclado não equivalem a certificação WCAG nem teste completo com leitor de tela. Aplicativo de e-mail, entrega de mensagem e eficácia antispam não foram testados. Não foram medidos Core Web Vitals de campo.

## Skills e documentação aplicadas

Tecnologias consultadas primeiro:

- **Next.js Best Practices:** manter conteúdo estático em Server Component, sem efeitos ou backend para um link de e-mail. Guias locais instalados de Server/Client Components e Link consultados antes do código.
- **shadcn:** reutilizar composição Card e Button existentes; âncora com `nativeButton={false}` e papel de link, preservando semântica e foco. Documentação de Card/Button consultada pelo CLI.
- **Playwright Best Practices:** locators por papel/nome, assertions com espera automática e teste de comportamento por teclado, sem sleeps.
- **Cloudflare:** escolher produtos conforme necessidade e respeitar arquitetura existente. Formulário com infraestrutura adicional foi adiado após decisão explícita do responsável.
- **Context7/MDN:** documentação de âncora HTML e mailto consultada para composição nativa e codificação dos parâmetros. Fonte: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a#linking_to_an_email_address.

Qualidade e processo:

- **Better Writing:** ação clara, proposta em avaliação, destino e alternativa manual; nenhuma promessa de cadastro ou envio concluído.
- **Accessibility:** região e heading nomeados, descrição contextual do link, foco visível, alvo mínimo de 44 pixels e reflow.
- **Clean Code / SOLID:** componente com uma responsabilidade, constantes de destino isoladas e composição mínima na página; não acoplar contato ao estado da revisão.
- **Separation of Concerns:** separar apresentação de configuração pública e de dados dos arquivos importados.
- **OpenSpec Propose / Apply:** especificar comportamento antes de implementar e registrar verificação antes de concluir as tarefas.

## Candidatas comparadas e descartadas

- **frontend-design:** reservada à próxima change exclusiva de identidade visual; esta entrega reutiliza o sistema atual.
- **nextjs-app-router-patterns:** Next.js Best Practices e guias locais já responderam à divisão server/client necessária; não há nova rota dinâmica ou fluxo de dados.
- **accessibility-compliance / accessibility-review:** Accessibility forneceu regras concretas para este CTA; auditoria completa de conformidade permanece fora do alcance de axe.
- Formulário hospedado, Server Actions e analytics não foram implementados: exigiriam infraestrutura e coleta adicionais. A orientação genérica de Server Actions não se aplica ao link nativo escolhido. A decisão do responsável de manter o mailto prevalece.

## Consulta que não respondeu

**Security Best Practices** fornece orientação geral de segurança, mas não resolve coleta de endereço público em mailto. A consulta seguinte à skill **Cloudflare** orientou a seleção de produtos por necessidade. A alternativa de formulário protegido foi apresentada; o responsável optou por manter contato público temporariamente. Nenhuma técnica de ofuscação é apresentada como proteção antispam.

No fechamento, **Git Workflow** orientou commit convencional, revisão do diff e push sem reescrever histórico; **OpenSpec Archive Change** orientou conferir artefatos/tarefas e sincronizar antes de arquivar. **OpenSpec Sync Specs** global foi consultada pela delegação prevista na skill de arquivamento, mas exige campos ausentes no JSON do CLI instalado. A sincronização nativa do CLI foi usada com validação ativa. Não houve necessidade de skill de tecnologia de interface adicional porque o fechamento alterou somente documentação/specs e Git.
