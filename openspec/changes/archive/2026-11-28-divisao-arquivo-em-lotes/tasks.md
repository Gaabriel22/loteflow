## 1. Partição e geração

- [x] 1.1 Implementar validação/faixas puras e reutilizar serialização CSV sem mudar saída integral (`Dividir registros`); skills: JavaScript Pro, Clean Code, SOLID, Separation of Concerns.
- [x] 1.2 Gerar ZIP/manifesto em Worker com teto, transferência e cancelamento (`ZIP local`); skills: JavaScript Pro; Context7/fflate 0.8.3.
- [x] 1.3 Compartilhar download Blob entre CSV/ZIP preservando nomes e revogação (`ZIP local`); skills: JavaScript Pro, Clean Code.

- [x] 1.4 Separar seletores, tabela mapeada e ciclo da cópia do componente de composição, preservando contratos e comportamento; skills: React State Management, Clean Code, SOLID, Separation of Concerns.

## 2. Interface e integração

- [x] 2.1 Compor tamanho, manifesto paginado e prévia por lote/coluna com autorização (`Conferir lotes`); skills: shadcn, Better Writing, Accessibility.
- [x] 2.2 Invalidar preparação/autorização ao mudar quantidade ou revisão e integrar à cópia (`ZIP local`); skills: React State Management, SOLID.
- [x] 2.3 Atualizar README/roadmap e limites reais; skills: Better Writing.

## 3. Verificação

- [x] 3.1 Testar faixas, reconstituição sem perda/duplicação, linhas irregulares, proteção, teto, 20.000 lotes e recursos por Vitest; skills: JavaScript Pro, Clean Code.
- [x] 3.2 Cobrir ZIP CSV/XLSX, edição/remoção, paginação de manifesto, cancelamento/obsolescência/falha e teclado/axe/reflow por Playwright; skills: Playwright Best Practices, Accessibility.
- [x] 3.3 Revisar MCP visual/mobile/desktop/200%, dados/Workers/URL/rede/console/heap e registrar limitações; skills: Accessibility, Playwright Best Practices.
- [x] 3.4 Rodar checks completos e registrar evidências; skills: OpenSpec Apply, Clean Code.
