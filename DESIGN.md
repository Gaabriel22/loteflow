---
name: LoteFlow
description: Clareza editorial para preparar planilhas de produtos no navegador.
colors:
  background: "#f5f6f8"
  foreground: "#172b4d"
  card: "#ffffff"
  primary: "#254edb"
  secondary: "#d6f36a"
  muted: "#edf0f5"
  muted-foreground: "#536078"
  accent: "#e9edfc"
  accent-foreground: "#213fa4"
  destructive: "#b32b38"
  border: "#d9dfe8"
  input: "#8491a7"
typography:
  display:
    fontFamily: "Manrope, Arial, Helvetica, sans-serif"
    fontSize: "clamp(1.75rem, 9.25vw, 2.25rem)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Manrope, Arial, Helvetica, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Manrope, Arial, Helvetica, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.375
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Manrope, Arial, Helvetica, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.75
  label:
    fontFamily: "Manrope, Arial, Helvetica, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: "1.25rem"
  code:
    fontFamily: "SFMono-Regular, Consolas, monospace"
    fontSize: "0.875rem"
    lineHeight: "1.25rem"
rounded:
  sm: "0.45rem"
  md: "0.6rem"
  lg: "0.75rem"
  xl: "1.05rem"
  2xl: "1.35rem"
  badge: "2rem"
  full: "9999px"
spacing:
  1: "0.25rem"
  2: "0.5rem"
  3: "0.75rem"
  4: "1rem"
  5: "1.25rem"
  6: "1.5rem"
  7: "1.75rem"
  8: "2rem"
  10: "2.5rem"
  12: "3rem"
  16: "4rem"
  20: "5rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.card}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 0.75rem"
    height: "2.25rem"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 0.75rem"
    height: "2.25rem"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 0.75rem"
    height: "2.25rem"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0.5rem 0.75rem"
    height: "2.75rem"
  badge-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.badge}"
    padding: "0.125rem 0.5rem"
    height: "1.25rem"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.xl}"
    padding: "1rem"
---

# Design System: LoteFlow

## Overview

**Creative North Star: "Catálogo de mercadorias"**

Uma interface clara de conferência: tinta azul profunda, papel frio e alinhamentos editoriais dão estrutura às linhas e colunas. O azul de ação identifica os próximos passos; pequenos sinais de lima ajudam a reconhecer contexto e sequência. A leitura dos dados tem prioridade sobre o ornamento.

A mesma linguagem conecta apresentação pública e área de trabalho. A marca reúne linhas de catálogo que terminam em uma seta; a tipografia local mantém continuidade entre títulos amplos, controles e revisão. Esta documentação registra a implementação, sem alegar fidelidade a um comp aprovado ou auditoria integral de acessibilidade.

**Key Characteristics:**

- Papel claro, superfícies brancas e tinta azul profunda.
- Títulos fortes, linguagem direta e dados tabulares.
- Lima pontual, ações azuis e problemas acompanhados de texto.
- Profundidade discreta, bordas suaves e reflow com rolagem interna das tabelas.

## Colors

A paleta combina a estabilidade da tinta azul com a clareza de uma folha de trabalho e um acento lima pontual. Os valores normativos estão no frontmatter e correspondem às propriedades de `src/app/globals.css`.

### Primary

- **Azul de ação — primary:** botões principais, links de ação, foco e pequenos ícones de orientação. O foco reutiliza este token por meio de `--ring`.

### Secondary

- **Lima de conferência — secondary:** números de etapas, seleção de texto e identificação da amostra fictícia. Sempre combinado com tinta escura.
- **Azul lavado — accent / accent-foreground:** par semântico disponível para contexto destacado; não substitui o azul de ação.

### Neutral

- **Papel frio — background:** fundo geral e campos.
- **Tinta azul — foreground:** texto principal e marca.
- **Folha branca — card:** cabeçalho, rodapé e superfícies de trabalho; também é o texto sobre o azul principal.
- **Cinza de apoio — muted / muted-foreground:** faixas de tabela e explicações secundárias.
- **Linha de grade — border:** divisórias e contornos de superfície.
- **Contorno de campo — input:** limites mais visíveis para controles de entrada.

O vermelho de revisão (`destructive`) tem função de erro e ação destrutiva; nas etiquetas usa fundo diluído e texto vermelho, acompanhado de descrição.

**The Contrast Rule.** Use tinta escura sobre lima; reserve branco sobre azul para ações principais. Não dependa somente da cor para comunicar um problema.

## Typography

**Display Font / Body Font:** Manrope variável local, com Arial, Helvetica e sans-serif como fallback. O arquivo em `src/app/fonts/` usa `next/font/local`, pesos disponíveis de 200 a 800 e `display: swap`; a licença OFL acompanha o ativo.

**Label/Mono Font:** SFMono-Regular, Consolas e monospace para códigos, sem substituir a fonte de interface. Valores monetários podem usar algarismos tabulares.

O caráter é funcional e firme: títulos com peso alto e entreletra compacto; parágrafos mais leves, com entrelinha confortável. Não há segunda família de display.

- **Display:** papel do título principal. O valor fluido do frontmatter vale abaixo de 640 px; passa a 3.75rem em 640 px e 4.5rem em 1024 px. Peso e entrelinha permanecem.
- **Headline:** títulos de seção, ampliados para 1.875rem a partir de 640 px no padrão observado.
- **Title:** títulos de card; a variante pequena reduz para 1rem.
- **Body:** explicação principal, com largura máxima de 42rem; passa a 1.125rem e entrelinha de 2rem em 640 px. Textos operacionais usam também o papel de label.
- **Label:** controles e navegação; navegação usa peso 600. Etiquetas e notas usam 0.75rem com entrelinha de 1rem ou 1.25rem conforme o contexto.

## Layout

O contêiner central tem largura integral até o máximo de 80rem, incluindo o padding: 1rem por lado na base, 2rem em 640 px e 3rem em 1024 px. A escala parte de incrementos de 0.25rem. As seções se separam por espaço e divisórias; cabeçalho e ações permitem quebra de linha.

A landing usa título amplo, explicação e ações, sequência de três etapas e amostra de planilha ocupando a largura disponível. Essa composição descreve a primeira superfície, sem impor o mesmo hero às telas futuras. Em 1024 px, explicação e ações passam a duas zonas; em telas menores seguem o fluxo vertical.

A amostra tem largura mínima interna de 40rem e rolagem horizontal dentro de uma região com nome acessível e foco por teclado. O documento não deve adquirir essa largura mínima. Células da amostra têm padding horizontal de 1.25rem, ampliado para 1.75rem em 640 px, e vertical de 0.875rem.

## Elevation & Depth

Predominam superfícies planas: papel, branco, linhas e fundos discretamente coloridos estabelecem os agrupamentos. Cards usam contorno sutil de tinta a 10%; campos mantêm a sombra mínima herdada do componente (`0 1px 2px 0 rgb(0 0 0 / 0.05)`). Anéis de foco comunicam interação, sem serem tratados como elevação decorativa. Não há sombra expressiva no hero.

## Shapes

Os raios reutilizados derivam da base de 0.75rem e estão extraídos no frontmatter. Controles usam o raio `lg`; cards e amostra usam `xl`. Etiquetas têm cápsulas de 2rem; números de etapa são círculos. O símbolo próprio tem base quadrada de cantos arredondados e traços arredondados, preservado em SVG local. Não é um ícone de biblioteca usado como logotipo.

## Components

### Buttons

Ações compactas, legíveis e sem brilho decorativo. O primário usa azul/branco; outline usa papel e borda; secondary usa lima/tinta. O tamanho padrão tem altura de 2.25rem. O tamanho grande do hero tem altura mínima de 3rem, padding vertical de 0.75rem e horizontal de 1.25rem, permitindo texto quebrado; a presença de ícone reduz o padding do lado correspondente para 1rem.

Hover do primário reduz sua opacidade a 90%; outline ganha fundo muted; secondary mistura 5% de tinta no lima. Foco usa borda azul e anel de 3px a 50%. Pressionar desloca a ação 1px, exceto gatilhos com popup. Disabled reduz opacidade a 50%. Os snippets do painel são amostras visuais: as ações reais permanecem nos componentes da aplicação.

### Chips

Etiquetas de 0.75rem e peso 500 identificam contexto e apontamentos. A amostra fictícia usa secondary; erros usam vermelho com fundo a 10%; o aviso de construção usa outline. Etiquetas informativas não devem parecer botões quando não têm ação.

### Cards / Containers

Superfície branca e raio `xl`, sem sombra alta. O card padrão usa ritmo e padding de 1rem; o pequeno usa 0.75rem. Seu rodapé tem divisor e fundo muted a 50%. A planilha demonstrativa usa borda explícita e espaçamento de tabela próprio.

### Inputs / Fields

Campos ocupam a largura disponível, com altura de 2.75rem, raio `lg` e contorno input. Placeholder usa muted-foreground. Foco muda a borda para azul e exibe anel; `aria-invalid` usa borda vermelha e anel vermelho a 20%. Campos desabilitados usam opacidade de 50%; mensagens devem explicar como seguir.

### Navigation

Marca à esquerda e destinos textuais com peso 600, flexíveis para quebrar em telas estreitas. Links têm altura mínima de 2.25rem, sublinhado e azul no hover. O link de salto se revela ao receber foco. O foco global observado usa contorno de 3px e afastamento de 4px, enquanto os controles usam seus próprios anéis.

### Marca e amostra de produtos

A marca combina símbolo SVG de 36px com wordmark de peso 800: 1.25rem na base e 1.5rem a partir de 640 px. A amostra de catálogo apresenta códigos, descrições, preços e apontamentos textuais; seus dados são explicitamente fictícios. Ilustra a revisão sem sugerir que alterações já foram aplicadas.

Transições de estado são breves; a implementação reduz durações para 0.01ms e desativa rolagem suave com `prefers-reduced-motion: reduce`.

## Do's and Don'ts

### Do:

- **Do** reutilizar tokens semânticos para conectar apresentação e área de trabalho.
- **Do** preservar texto de erro, foco visível, navegação por teclado e rolagem interna das tabelas.
- **Do** manter fontes e símbolo locais e identificar dados fictícios.
- **Do** usar lima com tinta escura e azul para os próximos passos.

### Don't:

- **Don't** transformar cores em única explicação de estado.
- **Don't** acrescentar métricas, garantias de ERP ou selos de conformidade sem evidência.
- **Don't** substituir a prova do produto por brilhos, gradientes ou ornamentos genéricos na apresentação atual.
- **Don't** tratar esta documentação como comprovação de auditoria WCAG ou de fidelidade a uma imagem aprovada.
