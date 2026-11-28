# LoteFlow

## Platform

Web, em português brasileiro. Uso em desktop e mobile, com teclado, toque e ampliação.

## Produto e público

Ferramenta independente para lojistas prepararem planilhas de produtos antes de importações. O trabalho central é abrir CSV/XLSX, relacionar colunas, localizar inconsistências, revisar valores e exportar a cópia preparada. Processamento local no navegador; nenhuma planilha é enviada.

## Stack

Next.js App Router, React, TypeScript strict, Tailwind CSS e componentes shadcn/Base UI. Workers para tarefas pesadas. Hospedagem prevista na Cloudflare; publicação é uma change posterior.

## Verdades e limites

- CSV UTF-8 e XLSX; limites atuais: 10 MiB, 20.000 registros e 100 colunas.
- Edição reversível, correções em lote com prévia e confirmação, relatórios, CSV integral e ZIP de lotes.
- Validação genérica e perfil Bling experimental/parcial; nenhuma parceria ou aceitação garantida por ERP.
- Sem backend, autenticação, assinatura, cobrança ou analytics.
- Interesse premium é uma proposta futura e contato voluntário por mailto. O responsável aceitou manter temporariamente o endereço público, com risco de spam registrado no roadmap.
- Acessibilidade tem alvo WCAG 2.2 AA; auditoria automatizada não comprova conformidade total.

## Voz e compromissos

Texto direto e calmo, ações com verbos e próximos passos claros nos erros. Preservar dados originais e explicar limites. Nome LoteFlow mantido. O responsável delegou a direção visual desta change, pedindo um resultado bonito, sem referência ou cor obrigatória. Documento inicial e roadmap continuam como fontes de escopo.
