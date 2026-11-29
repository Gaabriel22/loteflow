# Guia de uso do LoteFlow

Este guia detalha os fluxos e limites da revis?o local de planilhas. Para conhecer o produto, as decis?es t?cnicas e a instala??o, consulte o [README](../README.md).

## Abrir XLSX

Selecione um `.xlsx`, escolha uma aba no seletor e use **Abrir aba**. A revisão e o relatório incluem somente essa aba. Trocar de aba descarta mapeamento, edições e filtros anteriores. A primeira linha é o cabeçalho; linhas vazias internas permanecem. XLS, XLSM e arquivos com senha não são aceitos.

Textos mantêm os valores, inclusive zeros à esquerda. Números com formatos de zeros, como `00000`, preservam esses zeros; números gerais usam texto decimal e datas usam representação formatada. Não é possível recuperar dígitos ou zeros já perdidos no programa de planilhas. Abas com fórmulas, mesmo com resultados salvos, erros ou células mescladas são recusadas: salve uma cópia só com valores e desfaça as mesclagens. Nenhuma fórmula, macro, link ou HTML é executado.

SheetJS CE 0.20.3 (Apache-2.0) vem do [CDN oficial documentado](https://docs.sheetjs.com/docs/getting-started/installation/nodejs/), com integridade no lockfile. O pacote público npm `xlsx` está desatualizado. Para reinstalações com npm 12 e `allow-remote=none`, permita dependências remotas diretas apenas nesse comando: `npm ci --allow-remote=root`. Não é necessário alterar a configuração global. fflate 0.8.3 (MIT) inspeciona o ZIP e faz descompressão incremental com limites; o arquivo normalizado é entregue ao SheetJS. Ambas ficam no Worker carregado sob demanda, sem CDN em runtime.

Limites XLSX: 10 MiB comprimidos, 64 MiB expandidos, 32 MiB por parte, 2.048 entradas ZIP, 50 abas e 60 segundos ativos por operação. Cada aba aceita até 20.000 registros e 100 colunas. Arquivos fora dos limites são recusados integralmente. **Cancelar leitura** encerra o Worker; limpar ou trocar arquivo descarta dados e operações anteriores.

## Revisão paginada e relatório CSV

As tabelas original, mapeada e de apontamentos mostram até 100 registros por página, com navegação independente usando Pagination do shadcn. Os números dos registros são globais. Edite e restaure valores em qualquer página; as alterações permanecem ao navegar e a tabela original fica intacta. A validação usa todos os registros aceitos, inclusive para encontrar SKU repetido entre páginas.

Na lista de apontamentos, filtre por campo e severidade ou busque trechos de registro, valores e mensagens. A busca ignora caixa e acentos. Os filtros combinam antes da paginação e reiniciam a primeira página da lista. Resumo e relatório continuam completos para o arquivo. Edição e restauração mantêm filtros; mudar mapeamento ou arquivo reinicia os critérios. Use **Limpar filtros** para consultar todos os apontamentos novamente.

Baixe os apontamentos em CSV pelo botão na validação. O relatório cobre todos os registros analisados, inclui os valores mapeados no momento da solicitação e informa o total do arquivo. Avisos de cabeçalho permitem download mesmo antes do mapeamento e em arquivo sem registros de dados. A geração ocorre em Worker, permite cancelar e encerra ao trocar arquivo ou mapeamento. Sem apontamentos, o botão fica desabilitado. A saída é `loteflow-apontamentos.csv`.

## Correções locais em lote

Em **Corrigir em lote**, escolha colunas para aparar espaços nas extremidades, colunas exclusivas de preço/estoque para normalizar decimais e, se necessário, **Remover registros totalmente vazios em todas as colunas**. Nada vem selecionado. Colunas não mapeadas podem receber aparo somente quando escolhidas; colunas numéricas compartilhadas com SKU, GTIN ou descrição não permitem normalização decimal.

Use **Gerar prévia de correções** para revisar antes/depois, quantidade de células e registros removidos. O planejamento ocorre em Worker, pode ser cancelado e cobre todos os registros da cópia atual, independentemente de página/filtros. A prévia mostra até 100 mudanças por página; aspas e escapes tornam espaços e quebras de linha identificáveis. Só **Aplicar correções da prévia** muda a cópia. Descartar, editar ou mudar seleção, mapeamento, obrigatoriedade, perfil, arquivo ou aba invalida a prévia pendente.

A normalização troca apenas ponto/vírgula de números simples, sem arredondamento ou perda de zeros. Ignora valores com exatamente três casas, como `1,234`, por ambiguidade com milhar; também ignora múltiplos separadores, moeda, expoentes e fórmulas. Espaços externos só saem com aparo selecionado. Não deduplica códigos nem promete compatibilidade com ERP.

Remover vazios verifica todas as colunas atuais, incluindo não mapeadas e excedentes em linhas irregulares. Os sobreviventes mantêm ordem, edições e linha física/de aba de origem. Os números de registro e totais do relatório passam a descrever a cópia atual. A prévia original continua intacta.

**Desfazer último lote** recupera o snapshot anterior ao lote, incluindo edições manuais anteriores. Nova edição manual ou outro lote substitui essa possibilidade; **Restaurar todas as alterações** sempre recupera valores e registros originais. Aplicar/desfazer lote reinicia filtros/páginas dos resultados e cancela relatório anterior em geração. Edição individual mantém filtros. Tudo fica em memória; a exportação completa dos dados atuais é feita em uma ação separada, descrita abaixo.

## Exportar dados da cópia de trabalho

Use **Preparar CSV dos dados** para gerar a saída integral em Worker. Não exige mapeamento ou apontamentos: inclui todos os registros sobreviventes, todas as colunas e as edições/remoções confirmadas. Página e filtros não limitam a saída. A conferência permite selecionar qualquer coluna e paginar até 100 registros, mostrando original, cópia atual e valor protegido, inclusive cabeçalho. Linhas irregulares mantêm largura natural; só uma edição em coluna ausente pode estendê-las até a posição editada.

Antes do download, autorize a proteção indicada. Cabeçalhos e células iniciados por sinais de fórmula ASCII/fullwidth, inclusive após espaços/controles, e controles iniciais recebem apóstrofo somente na saída. Isso também pode afetar códigos e números negativos. A prévia informa as células afetadas e a quantidade total; nenhum valor da cópia muda por causa da proteção. Não há estratégia universal para todos os programas, salvar e reabrir CSV ou importações: confira no destino.

**Baixar CSV dos dados** inicia `loteflow-dados.csv`: UTF-8/BOM, ponto e vírgula, CRLF e todas as células entre aspas. Cabeçalhos repetidos/vazios, zeros, precisão decimal textual, células vazias e colunas excedentes são preservados, exceto a proteção autorizada. A saída não reproduz bytes, codificação ou delimitador original. Planilhas podem inferir tipos e remover zeros ao abrir o CSV. XLSX exporta somente valores atuais da aba aberta, sem estilos ou outras abas; não é um arquivo XLSX nem layout validado para ERP. Zero registros permite CSV só com cabeçalho.

Preparação pode ser cancelada ou descartada. Edição, restauração, lote, remapeamento, perfil, obrigatoriedade, arquivo ou aba invalidam CSV/consentimento anteriores. Limite de saída: 64 MiB; falhas não baixam conteúdo parcial. Worker é encerrado ao concluir, cancelar ou falhar; Object URL é revogada após solicitar download. Tudo permanece local, sem persistência ou envio. O relatório de apontamentos mantém nome e ação próprios.

## Dividir em lotes CSV

Em **Dividir dados em lotes**, escolha de 1 a 20.000 registros de dados por lote. Cabeçalho não conta nessa quantidade. A sugestão de 1.000 é editável e não garante aceitação pelo ERP. **Preparar lotes CSV** reúne todos os registros atuais, independentemente de mapeamento, página ou filtros, em faixas consecutivas. O último lote contém o restante; cada CSV repete o cabeçalho.

O manifesto mostra arquivo, faixa global, quantidade, bytes e células protegidas, com até 100 lotes por página. Use **Conferir lote N** para consultar original/cópia/CSV de qualquer lote por coluna e página. Os números de registro continuam globais na cópia, e a origem continua a do documento importado. Alterações confirmadas, removidos e linhas irregulares seguem a mesma política da exportação integral.

Após conferir e autorizar a proteção, **Baixar ZIP dos lotes** solicita `loteflow-lotes.zip`, contendo somente `loteflow-lote-00001.csv` e seguintes, em ordem. Cada CSV usa UTF-8/BOM, ponto e vírgula, CRLF, aspas e a mesma proteção explícita com apóstrofo. Cabeçalhos repetidos entre arquivos contam novamente no total de células protegidas. CSVs da aba XLSX aberta contêm somente seus valores, sem outras abas ou estilos. Confira códigos/negativos/zeros no destino; não há promessa de proteção universal ou compatibilidade ERP.

Toda preparação ocorre em Worker cancelável. Soma dos CSVs e ZIP final têm limite de 64 MiB cada, sem download parcial. Muitos lotes pequenos repetem mais cabeçalhos: se atingir o limite, aumente registros por lote ou use arquivo menor. O ZIP armazena os CSVs sem compressão de conteúdo. Zero registros não cria ZIP vazio; use a exportação integral para baixar só o cabeçalho. Mudar quantidade ou revisão invalida ZIP/consentimento anteriores. Não há transmissão, persistência ou múltiplos downloads automáticos; Object URL é revogada após solicitar o download.

O componente de composição da revisão foi separado de seus seletores (`csv-column-fields.tsx`), tabela paginada (`mapped-csv-preview-table.tsx`) e ciclo de edição/restauração (`use-csv-working-copy.ts`). Perfil, obrigatoriedade, paginação, foco e regras de invalidação permanecem nos contratos existentes.

## Interesse em uma possível versão premium

A seção **Tem interesse em uma possível versão premium?** apresenta uma ideia em avaliação, sem plano pago, preço ou data definidos. **Tenho interesse** abre uma mensagem editável no aplicativo de e-mail do visitante para `gabrielvieira2205@gmail.com`, endereço público autorizado pelo responsável. O visitante decide se deseja enviar; se o aplicativo não abrir, pode copiar o endereço e escrever manualmente.

Assunto e corpo são fixos. Arquivo, células, edições e parâmetros da página não entram na mensagem. O site não coleta o contato, registra cliques ou confirma envio/recebimento. O envio voluntário depende do aplicativo e do provedor de e-mail do visitante. Não há cadastro, assinatura ou cobrança.

## Validações genéricas e localização

Em **Campos obrigatórios**, use os checkboxes para exigir preenchimento dos campos mapeados. Descrição, Preço e Estoque são obrigatórios por padrão; SKU e GTIN, opcionais. Campos opcionais vazios não recebem erro de formato, mas valores preenchidos continuam sendo validados. Se todos os campos mapeados estiverem vazios, a linha gera somente um Aviso. A seleção permanece ao editar, restaurar, paginar ou remapear; trocar arquivo/aba restaura o padrão. Isso não altera células nem define regras de ERP.

Cabeçalhos repetidos geram Aviso por coluna envolvida, mesmo sem mapeamento ou registros de dados. A comparação ignora espaços externos e caixa e normaliza Unicode NFC; mantém acentos distintos e ignora nomes vazios. Os nomes originais não mudam. Antes de mapear campos, nenhum registro de dados é contado como analisado; os avisos estruturais continuam disponíveis.

SKU duplicado, GTIN com dígito verificador inválido, números inválidos e campos obrigatórios vazios geram Erro. Linha vazia e cabeçalho repetido geram Aviso. Essas classificações descrevem regras genéricas, sem afirmar aceitação ou rejeição por ERP. O resumo soma ambas as coleções; cabeçalhos não contam como registros de produtos afetados.

Cada apontamento mostra registro global, linha de origem e coluna numérica/letra quando aplicável. CSV usa a linha física inicial, incluindo cabeçalhos e células entre aspas com quebras de linha; CRLF conta uma vez. XLSX usa a linha da aba aberta. Registro 1 costuma estar na linha 2, mas pode começar depois em CSV multilinha. Linha inteira não inventa coluna; localização desconhecida fica vazia no relatório. O relatório acrescenta **Severidade**, **Linha de origem** e **Coluna de origem** antes dos valores mapeados. Avisos de cabeçalho usam linha 1 e registro vazio.

## Perfis de validação

**Genérico**, versão `1`, é o padrão. **Bling experimental**, versão `2026-11-20.1`, mantém a base genérica e acrescenta dois avisos preparatórios para produtos simples: SKU mapeado acima de 60 caracteres e documento acima de 1.000 registros. Esses limites foram conferidos em 20/11/2026 no [guia oficial de produtos simples por planilha](https://ajuda.bling.com.br/hc/pt-br/articles/360062630653-Cadastrar-produtos-simples-por-planilha). Reconfira a fonte antes de atualizar o perfil.

A revisão é parcial: não verifica layout oficial, variações, campos fiscais nem todos os requisitos de cadastro/atualização. Não há parceria ou certificação. Ausência de apontamentos não garante aceitação. A configuração de campos obrigatórios continua sendo uma escolha genérica local, sem representar exigência do Bling. Nenhum código é truncado, nenhum arquivo é dividido e o limite local permanece 20.000 registros.

A contagem orientativa de SKU usa pontos de código Unicode e o valor original, incluindo espaços externos, sem normalizar ou remover conteúdo. SKU composto apenas de espaços mantém o aviso genérico de linha vazia. O guia não detalha segmentação Unicode; caracteres compostos devem ser conferidos no destino. O aviso de tamanho considera todos os registros aceitos, inclusive linhas vazias, para orientar revisão antes de preparar lotes.

Alternar perfil preserva dados, mapeamento, edições e obrigatoriedade, reinicia os filtros/página de resultados e cancela relatório anterior em geração. Novo arquivo/aba retorna ao Genérico. O relatório integral inclui **Perfil de validação** e **Versão do perfil**, capturados junto com os apontamentos; avisos de Arquivo têm registro, linha e coluna vazios. Nenhuma consulta ao Bling ocorre durante a revisão; o link para o guia abre somente quando acionado.

O download usa UTF-8 com BOM e ponto e vírgula. Células potencialmente interpretáveis como fórmulas recebem apóstrofo apenas no relatório; a política aparece antes do botão. Programas de planilha podem inferir tipos ao abrir CSV, inclusive remover zeros à esquerda. O relatório não substitui o arquivo de produtos corrigido. Nenhum conteúdo é enviado ou persistido pela aplicação.

Os componentes locais foram gerados com shadcn CLI; o código está versionado em `src/components/ui/`. Pagination usa a composição oficial com botões nativos para mudar dados locais. O CLI não fica como dependência instalada, pois não é necessário para executar a aplicação.
