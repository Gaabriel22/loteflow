## Why

O MVP já permite revisar e exportar planilhas. A próxima etapa permite que visitantes sinalizem interesse em uma possível versão premium, sem cobrar ou apresentar recursos futuros como disponíveis.

## What Changes

- Apresentar seção pública com CTA “Tenho interesse”, deixando claro que premium está em avaliação, sem preço ou data definidos.
- Abrir composição de e-mail para `gabrielvieira2205@gmail.com` somente por ação explícita, com assunto/corpo fixos editáveis no aplicativo de e-mail.
- Explicar o que a ação abre, sem anunciar contato recebido, inscrição ou envio que a aplicação não consegue confirmar.
- Manter arquivos e conteúdo da revisão fora de links, mensagens de contato, logs e analytics.

## Capabilities

### New Capabilities

- `premium-interest`: apresentação honesta de proposta futura e acesso voluntário ao canal de contato.

### Modified Capabilities

Nenhuma alteração nos requisitos de importação, validação, correção ou exportação.

## Impact

Componente público dedicado, composição na landing, documentação e testes de acessibilidade/navegação/privacidade. Sem autenticação, checkout, assinatura, API, armazenamento de contatos ou nova dependência. Analytics permanece opcional e separado.

Endereço público definido explicitamente pelo responsável: `gabrielvieira2205@gmail.com`. Não enviar e-mail automaticamente nem criar mensagem de inscrição/contato recebido. O site apenas abre a composição no aplicativo configurado pela pessoa.
