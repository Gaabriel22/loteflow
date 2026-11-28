# premium-interest Specification

## Purpose
TBD - created by archiving change interesse-premium. Update Purpose after archive.
## Requirements
### Requirement: Apresentar proposta premium sem venda antecipada
A aplicação MUST apresentar seção pública com CTA visível “Tenho interesse” e explicar que uma possível versão premium está em avaliação, sem preço ou data definidos. MUST NOT apresentar checkout, assinatura, recurso premium disponível, cobrança ou garantia de entrega. MUST preservar uso atual da aplicação sem cadastro/pagamento e não bloquear a revisão por interesse premium.

#### Scenario: Conhecer a proposta
- **WHEN** a pessoa consulta a seção de interesse premium
- **THEN** identifica a natureza futura da proposta e pode continuar usando os recursos atuais sem aderir ou pagar

### Requirement: Abrir contato voluntário sem transmitir planilhas
A ação MUST usar mailto para `gabrielvieira2205@gmail.com`, com assunto e corpo fixos codificados e editáveis no aplicativo da pessoa. MUST explicar antes da ação que abre composição de e-mail e que enviar é uma decisão da pessoa. MUST exibir endereço/instrução manual quando não houver aplicativo configurado. MUST NOT anexar ou interpolar dados importados, enviar e-mail automaticamente, persistir contato, coletar clique ou anunciar mensagem recebida/inscrição confirmada.

#### Scenario: Acionar interesse
- **WHEN** a pessoa ativa “Tenho interesse”
- **THEN** o navegador recebe URI mailto com destinatário e texto fixos, sem arquivos, nomes, valores ou anexos; a página não mostra confirmação de envio

#### Scenario: Revisar arquivo antes do contato
- **WHEN** a pessoa importa/edita arquivo e depois aciona o interesse
- **THEN** a URI é idêntica à versão sem arquivo e os dados da revisão permanecem locais/intactos

### Requirement: Manter contato acessível, responsivo e estático
A seção MUST ter heading/nome acessível, link com contexto de destino, descrição e foco visível. MUST funcionar por teclado/toque e manter página sem overflow em mobile/reflow, com e-mail quebrando quando necessário. MUST usar componentes shadcn existentes sem nova dependência, endpoint, script de coleta ou prefetch externo. SEO/schema MUST descrever somente fatos públicos existentes.

#### Scenario: Ativar por teclado sem cobrança
- **WHEN** a pessoa navega até o CTA por teclado e ativa com Enter
- **THEN** o link tem nome e foco claros e somente solicita abertura do e-mail, sem checkout ou envio confirmado

#### Scenario: Consultar em tela estreita
- **WHEN** a seção aparece em mobile ou reflow equivalente a 200%
- **THEN** endereço, texto e CTA cabem na página, sem esconder a alternativa manual
