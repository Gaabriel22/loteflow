## Context

O documento inicial permite contato opcional ou clique anônimo para avaliar demanda. Analytics segue opcional/separado no roadmap. O responsável definiu explicitamente `gabrielvieira2205@gmail.com` como destino público. A aplicação continua sem API, autenticação ou armazenamento de contatos.

## Goals / Non-Goals

**Goals:** apresentar intenção futura com honestidade e abrir contato voluntário, sem copiar dados de arquivos.

**Non-Goals:** checkout, assinatura, preço/prazo prometido, captura de lead no site, envio automático, formulário hospedado, contagem de cliques ou nova dependência.

## Decisions

- `src/lib/premium-interest.ts`: endereço público e URI mailto com assunto/corpo estáticos codificados. Nenhum argumento do importador, querystring da página, nome de arquivo, SKU ou dado pessoal entra na URI. Não usar endereço de Git ou variável secreta. Destino só muda por decisão explícita de configuração/código.
- `src/components/premium-interest.tsx`: seção pública dedicada com Card completo e Button shadcn renderizado como âncora nativa. Sem estado, efeito, fetch, handler de formulário ou listener de clique. Conteúdo estático segue Server Component; a página só compõe o novo componente, preservando os módulos de revisão.
- Colocar seção após importação e antes de privacidade, com âncora `#interesse-premium`, heading próprio e nome acessível do link incluindo interesse premium e e-mail. Mostrar endereço como texto copiável e instrução caso o aplicativo não abra. Não adicionar API Clipboard só para copiar.
- Texto distingue proposta em avaliação dos recursos atuais. Sem preço, data, recurso premium pronto ou confirmação de cadastro. A ação abre composição editável no aplicativo configurado; o envio depende da pessoa. O site não consegue verificar entrega ou garantir que um aplicativo esteja configurado.
- Reutilizar tokens/variantes, layout com largura mínima zero e quebra de e-mail em telas estreitas. Sem nova animação. Não inserir Product/Offer/preço em schema para uma proposta futura. Title/description/indexabilidade existentes permanecem factuais e serão conferidos.
- Privacidade no próprio contexto: contato acontece no aplicativo de e-mail; nenhum arquivo, valor ou anexo é incluído automaticamente. Não existe persistência ou analytics de interesse nesta change. Isso mantém o escopo de processamento local e explica o único encaminhamento externo voluntário.

## Risks / Trade-offs

- O endereço público pode ser coletado por robôs. Após esclarecimento desse risco, o responsável decidiu manter o mailto por enquanto. Não ofuscar como se isso impedisse spam nem prometer proteção inexistente. Reavaliar formulário protegido antes de ampliar a divulgação, conforme roadmap.
- mailto pode não abrir sem aplicativo configurado: exibir endereço e alternativa manual; não anunciar envio/inscrição.
- Contato não mede clique por si só: quem avalia demanda recebe mensagens efetivamente enviadas; não inventar contador local. Analytics continua opcional.
- Testar ativação sem abrir aplicativo real nem enviar e-mail: impedir ação padrão no ambiente de teste e capturar somente URI; verificar destino e independência dos dados importados. Não usar ferramentas de envio.
- Reflow e axe não substituem zoom nativo/leitor de tela; registrar limites da revisão MCP. Para performance, confirmar rota estática, ausência de nova dependência/calls e bundle/tempo local sem prometer Core Web Vitals.
- Regra genérica da skill Next.js sugere Server Actions para input: não se aplica, pois não há input no site. Restrição explícita do MVP sem backend prevalece. CTA solicitado “Tenho interesse” é mantido no texto visível, com contexto acessível de destino.
