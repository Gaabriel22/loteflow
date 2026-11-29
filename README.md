<img src="public/brand/loteflow-mark.svg" alt="Símbolo do LoteFlow" width="64" height="64">

# LoteFlow

Prepare planilhas de produtos antes de importar: encontre inconsistências, revise uma cópia e exporte os dados com as alterações que você confirmou.

**[Abrir o LoteFlow](https://loteflow.gaabriel22.workers.dev/)**

Uma planilha pode parecer pronta e ainda conter SKU repetido, GTIN inválido ou números ambíguos. O LoteFlow dá ao lojista uma etapa de conferência antes da importação, com localização dos problemas e preservação dos dados originais. O processamento acontece no navegador: a aplicação não envia planilhas a servidores.

> **Código proprietário — todos os direitos reservados.** A disponibilidade deste repositório não autoriza reutilizar o código próprio do projeto. Consulte os [termos de uso do código](LICENSE).

## Da planilha à cópia revisada

1. **Abra CSV ou XLSX.** No XLSX, escolha uma aba para não misturar documentos com estruturas diferentes.
2. **Mapeie as colunas.** Indique SKU, GTIN, descrição, preço e estoque; a ferramenta não presume o significado dos cabeçalhos.
3. **Localize inconsistências.** Apontamentos mostram registro e origem. Filtros por campo, severidade e busca ajudam a priorizar a revisão.
4. **Edite ou corrija em lote.** O original permanece intacto. Lotes exigem prévia porque aparar espaços, normalizar números ou remover linhas pode mudar o sentido dos dados.
5. **Exporte o resultado.** Relatório de apontamentos, CSV integral e ZIP de lotes atendem etapas diferentes: conferir problemas, levar dados preparados ao destino ou dividir o volume de importação.

As tabelas são paginadas, mas validação e exportação consideram todos os registros aceitos. Navegar por uma página não esconde duplicidades nem limita o arquivo gerado.

O perfil **Genérico** é o padrão. **Bling experimental** acrescenta avisos parciais, com fonte e versão registradas, sem integrar com o ERP. Essa separação evita apresentar regras genéricas como exigências oficiais. Não há parceria, certificação ou garantia de aceitação.

O [guia de uso](docs/GUIA-DE-USO.md) detalha formatos, obrigatoriedade, correções, desfazer, relatórios e exportações.

## Decisões técnicas e seus motivos

| Decisão                                       | Por quê                                                                                                                                                                          |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Processamento local, sem API, banco ou upload | A revisão não precisa guardar planilhas de clientes. Manter arquivos no navegador reduz a exposição dos dados e dispensa cadastro para o fluxo atual.                            |
| Next.js App Router, React e TypeScript strict | A página pública é gerada no build; componentes interativos cuidam da revisão no navegador. Tipos explícitos ajudam a manter os contratos entre parsing, validação e interface.  |
| Regras de domínio separadas da interface      | Validação, correções e exportação precisam funcionar sem depender da tabela visível. Funções puras permitem testar preservação de valores e entradas inválidas diretamente.      |
| Web Workers                                   | Leitura e preparação de arquivos ficam fora da thread da interface. Encerrar o Worker permite cancelar uma operação sem esperar sua conclusão.                                   |
| Papa Parse, SheetJS CE e fflate               | Papa Parse interpreta CSV; fflate inspeciona e descomprime o ZIP com limites antes da leitura XLSX pelo SheetJS. O suporte XLSX carrega sob demanda para reduzir o peso inicial. |
| Tailwind CSS e shadcn/ui com Base UI          | Componentes compartilhados e tokens semânticos mantêm controles e estados consistentes, com espaço para a identidade visual própria.                                             |
| Exportação estática em Workers Static Assets  | O MVP não exige servidor Next em execução. A Cloudflare entrega os arquivos prontos, preservando o processamento das planilhas no navegador.                                     |
| Vitest, Playwright e axe                      | Testes unitários cobrem regras e casos adversariais; navegadores verificam interação, Workers, downloads e entrega estática. Axe complementa a revisão de acessibilidade.        |

### Preservar antes de automatizar

SKU e GTIN são tratados como texto para conservar zeros à esquerda. A normalização decimal ignora casos ambíguos, como `1,234`: decidir entre decimal e milhar sem contexto pode corromper o cadastro. Colunas não mapeadas continuam na cópia e nas exportações.

Antes do download dos dados, a interface mostra valores potencialmente interpretáveis como fórmulas e pede autorização para protegê-los com apóstrofo na saída. Essa proteção pode afetar códigos e números negativos; por isso, aparece na conferência e não altera a cópia de trabalho. Não há proteção universal para todos os programas de planilhas: confira o arquivo no destino.

### Limites para conter memória e tempo

- **Entrada:** até 10 MiB, 20.000 registros de dados e 100 colunas. Arquivos maiores são recusados para não carregar volumes arbitrários na memória do navegador.
- **CSV:** UTF-8, com ou sem BOM; vírgula, ponto e vírgula ou tabulação. Codificação inválida é recusada para não substituir caracteres silenciosamente.
- **XLSX:** até 50 abas, 64 MiB expandidos e 60 segundos ativos por operação, além de limites internos de ZIP. Isso contém a expansão de arquivos comprimidos.
- **Conteúdo XLSX:** fórmulas, erros, células mescladas e arquivos com senha são recusados. Salve uma cópia apenas com valores e desfaça mesclagens para evitar interpretação implícita.
- **Saída:** CSV integral, relatório CSV ou ZIP de lotes CSV. O CSV dos dados, a soma dos CSVs em lotes e o ZIP final têm limite de 64 MiB cada. A entrada XLSX exporta somente valores da aba aberta, sem estilos nem outras abas.
- **Sessão:** dados e alterações ficam em memória, sem persistência pela aplicação. Recarregar ou fechar a página perde a revisão; exporte antes de sair.

## Executar localmente

Instruções para o responsável pelo projeto ou pessoas com autorização de uso do código.

Use **Node.js `^24.22.0` ou `^26.12.0`** e **npm `12.2.1`**, conforme `package.json`. As faixas acompanham os requisitos das ferramentas Cloudflare. O lockfile fixa dependências para reduzir diferenças entre instalações.

```powershell
npm ci
npm run dev
```

Abra `http://localhost:3100`. A demonstração usa dados fictícios para apresentar o fluxo antes da seleção de uma planilha.

SheetJS CE vem do CDN oficial **durante a instalação**, com integridade no lockfile, porque o pacote público npm `xlsx` está desatualizado. Se npm 12 bloquear essa dependência por `allow-remote=none`, use `npm ci --allow-remote=root` apenas nessa instalação. A aplicação não busca bibliotecas em CDN durante o uso.

### Conferir a entrega de produção

```powershell
npm run build
npm run preview
```

O preview abre em `http://127.0.0.1:8787/`. Ele serve `out/` no Miniflare, com roteamento e cabeçalhos do runtime Cloudflare, para conferir a entrega estática antes de fazer upload. `npm start` executa esse mesmo preview; reinicie após outro build.

O build gera `_headers` com CSP por hashes dos scripts inline necessários. Essa etapa existe porque `headers()` do Next não configura a hospedagem de uma exportação estática. Só assets de build recebem cache imutável, para permitir revalidação do HTML e de arquivos de nome estável.

Configure `NEXT_PUBLIC_SITE_URL` com a origem HTTPS real **antes do build** para canonical e sitemap. Sem a variável, esses endereços são omitidos para não publicar domínio fictício ou localhost. Consulte o [procedimento de publicação e rollback](docs/PUBLICACAO.md) antes de definir conta, URL ou executar deploy.

### Comandos e finalidade

| Comando                                   | Por que executar                                                                            |
| ----------------------------------------- | ------------------------------------------------------------------------------------------- |
| `npm run lint`                            | Encontrar problemas cobertos pelo ESLint.                                                   |
| `npm run typecheck`                       | Conferir contratos TypeScript sem gerar arquivos.                                           |
| `npm run format:check` / `npm run format` | Verificar ou aplicar o formato compartilhado, com Prettier sem ponto e vírgula.             |
| `npm test`                                | Verificar regras puras, parsing, exportação e casos adversariais.                           |
| `npm run test:browsers`                   | Instalar os executáveis fixados de Chromium, Firefox e WebKit antes dos E2E.                |
| `npm run test:e2e`                        | Conferir fluxos no servidor de desenvolvimento.                                             |
| `npm run test:static`                     | Conferir o artefato já construído, incluindo CSP, MIME, cache e 404. Execute o build antes. |
| `npm run deploy:check`                    | Validar o pacote por dry-run, sem publicar. Execute o build antes.                          |

## Organização do código

A separação segue responsabilidades para que mudanças de interface não reescrevam regras de arquivos.

| Caminho                                         | Responsabilidade                                                                            |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `src/app/`                                      | Página pública, layout, fonte local e metadata.                                             |
| `src/components/`                               | Fluxos de importação, revisão e exportação; `ui/` reúne componentes shadcn.                 |
| `src/domain/`                                   | Mapeamento, validação, perfis, correções e regras de exportação independentes da interface. |
| `src/lib/parsers/` e `src/lib/export/`          | Leitura dos formatos, comunicação com Workers e downloads locais.                           |
| `src/workers/`                                  | Execução das operações pesadas e canceláveis.                                               |
| `config/` e `scripts/`                          | Política HTTP, geração de headers e preview estático.                                       |
| `tests/unit/`, `tests/e2e/` e `tests/fixtures/` | Regras isoladas, fluxos em navegador e arquivos fictícios.                                  |
| `openspec/`                                     | Requisitos vigentes e histórico das changes, para registrar o motivo de cada evolução.      |

## Estado do projeto

O MVP está [publicado na Cloudflare](https://loteflow.gaabriel22.workers.dev/), com importação, revisão, correções, relatórios e exportações locais. A primeira publicação foi verificada em 29/11/2026: 100 testes E2E passaram no destino real, em Chromium, Firefox e WebKit, incluindo CSP, MIME, cache, 404 e fluxos com arquivos fictícios. Canonical, sitemap e robots usam a origem pública confirmada. Consulte o [registro da publicação](docs/PUBLICACAO.md#publicação-verificada) para versão e limites da revisão.

A preparação registrou 209 testes unitários e 103 E2E em Chromium, Firefox e WebKit. A revisão cobre teclado, axe e reflow, mas não comprova conformidade total com WCAG 2.2 AA; zoom nativo de 200% permanece sem comprovação nessa revisão. Consulte as [evidências e limitações da entrega](openspec/changes/archive/2026-11-29-preparacao-publicacao/verification.md).

Não há autenticação, assinatura, cobrança ou analytics. O contato sobre uma possível versão premium abre uma mensagem no aplicativo de e-mail do visitante; não envia planilhas nem confirma envio pelo site. O responsável optou por manter o endereço público, com risco de coleta por robôs registrado no roadmap.

- [Contexto do produto](PRODUCT.md): público, escopo e compromissos.
- [Sistema visual](DESIGN.md): marca, tipografia, cores e composição.
- [Guia de uso](docs/GUIA-DE-USO.md): comportamento detalhado e limites dos arquivos.
- [Publicação e rollback](docs/PUBLICACAO.md): preparação, destino real e recuperação de versões.
- [Roadmap e decisões](docs/ROADMAP.md): histórico, pendências operacionais e etapas opcionais.

## Direitos sobre o código

**Copyright © 2026 Gabriel Amaral. Todos os direitos reservados.** O código próprio do LoteFlow é proprietário e não é oferecido sob licença open source. Sem autorização prévia e expressa por escrito do titular, não é permitido usar, copiar, modificar, redistribuir, sublicenciar ou comercializar esse código, no todo ou em parte, ressalvadas as permissões legais e da plataforma aplicáveis.

O repositório público permite conhecer o trabalho, mas não concede licença geral de reutilização. Os [termos em LICENSE](LICENSE) preservam os direitos de visualização e fork previstos pelo GitHub e as licenças de terceiros. Consulte também os [avisos de terceiros](public/third-party-notices.txt) e a [licença OFL da fonte Manrope](src/app/fonts/OFL.txt).
