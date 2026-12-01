# Design

Visual aprovado: tema escuro com cara de terminal amigável. Os protótipos de referência estão
em `docs/design-reference/` (um arquivo por tela).

## Tokens

### Cores

| Token | Hex | Uso |
|---|---|---|
| `bg` | `#0E1322` | Fundo da página |
| `surface` | `#182036` | Cards e painéis |
| `surface-2` | `#1E2640` | Células de memória e nós |
| `surface-3` | `#222B45` | Botões secundários, trilho da barra de progresso |
| `border` | `#2E3858` | Bordas padrão, células vazias (tracejado) |
| `text` | `#EEF1F8` | Texto principal |
| `text-muted` | `#A3ACC6` | Texto secundário, rótulos, endereços |
| `accent` | `#5EEAD4` | Valores, ação primária, sucesso, passo atual |
| `accent-dim` | `#2F7F76` | Passos já vistos na barra de progresso |
| `pointer` | `#FBBF24` | Ponteiros, endereços em destaque, "META", elementos deslocados |
| `pointer-bg` | `#2A2614` | Fundo de célula apontada ou em destaque |
| `danger` | `#F87171` | Erro, NULL inválido, vazamento, "Cuidado" |
| `danger-bg` | `#2A161C` | Fundo da área de memória perdida |
| `type-double` | `#7DA2FF` | Tipo double (módulo Bytes e tipos); 3º nó no mapa da linked list |
| `type-string` | `#F0A6CA` | Tipo string e `\0` |

Significado consistente: **teal = valor/sucesso**, **âmbar = endereço/ponteiro/atenção**,
**vermelho = erro**. Nunca dependa só da cor: erros também usam texto, borda tracejada ou rótulo.

### Tipografia

- **Space Grotesk** (500, 700): títulos e texto.
- **JetBrains Mono** (400, 600): código, endereços, valores, rótulos técnicos, eyebrows em caixa alta.
- Servidas localmente via `@fontsource` (sem Google Fonts).

| Uso | Tamanho / peso |
|---|---|
| Título de slide | 28px / 700, line-height 1.15 |
| Título de resumo | 26px / 700; subtítulo 20px / 700 |
| Corpo de slide | 16px, line-height 1.5, `text-muted` com destaques em `text` |
| Corpo de painel | 14–15px, line-height 1.45 |
| Eyebrow (ex.: `CONCEITO · 1/3`) | Mono 12px / 600, letter-spacing 0.08em, `accent` |
| Valor em célula | Mono 17–20px / 700, `accent` |
| Endereço | Mono 11px, `text-muted` (ou `pointer` quando em destaque) |

### Forma e espaçamento

- Raios: card grande 16px, card médio 14px, botão 12–14px, célula 8–12px, chip 6px.
- Gaps: 14–16px entre blocos da tela; 8px entre botões; 4–8px em grids de células.
- Padding da tela no celular: 20px.
- Alvos de toque: **mínimo 44×44px** (inclusive os segmentos da barra de progresso).

## Estrutura de tela de um módulo

```
┌─────────────────────────────────────┐
│ [×]  NOME DO MÓDULO          3/6    │  StepperHeader
│      ▬▬▬ ▬▬▬ ▬▬▬ ▬▬▬ ▬▬▬ ▬▬▬        │  segmentos clicáveis (navegação livre)
├─────────────────────────────────────┤
│ EYEBROW                             │
│ Título                              │  StepBody (rola se precisar)
│ Corpo curto                         │
│ [visual / sandbox]                  │
├─────────────────────────────────────┤
│ [Voltar]  [   Próximo / Concluir   ]│  FooterNav (fixo)
└─────────────────────────────────────┘
```

## Componentes

| Componente | Comportamento |
|---|---|
| `StepperHeader` | Botão sair (×, `aria-label`) para a trilha; nome do módulo; `n/total`; segmentos como `<button>` com `aria-label="Ir para o passo N"` e `aria-current="step"` no atual. Cores: atual `accent`, vistos `accent-dim`, futuros `border` |
| `ConceptSlide` | Eyebrow + título + 1 parágrafo + 1 visual + no máximo 1 bloco extra (código, colinha ou analogia) |
| `MemoryCell` | Valor (mono, `accent`), endereço embaixo, rótulo opcional (ex.: `▲ p`). Estados: normal, apontada (borda e fundo `pointer`), vazia (borda tracejada), deslocada (`pointer`), nova (borda `accent`), eliminada (opacidade 0.3 + riscado) |
| `PointerPanel` | Caixa `p` âmbar + `p = 0x..` e `*p = valor`; borda tracejada vermelha quando NULL |
| `ListNode` | Nome·valor, área do `next` em `pointer-bg`; setas âmbar entre nós; `NULL` tracejado |
| `PredictionCard` | Chip `PREVISÃO` → `ACERTOU`/`ERROU`; opções como `<button>`; o tabuleiro fica `inert` até responder |
| `GoalCard` | Chip `META` (âmbar) → `FEITO` (teal) quando resolvido, `OPS` (vermelho) em estado de erro; borda acompanha |
| `FeedbackLine` | `aria-live="polite"`, altura mínima para não pular o layout; cores info/sucesso/erro/atenção |
| `ActionButton` | Primário: fundo `accent`, texto `bg`, 700. Secundário: `surface-3` com borda. Ações de código em mono (`*p += 1`) |
| `SummaryList` | Card com itens `+` (teal) para "quando usar" e `!` (vermelho) para "cuidados" |
| `FooterNav` | "Voltar" (oculto no passo 1) + botão primário de largura total: "Próximo", "Vamos brincar", "Ir para o desafio", "Ver resumo"; no resumo vira link "Concluir módulo / próximo: X" (ou "Concluir a Fase 1 / voltar para a trilha") |

## Desktop (≥ 1024px)

- Brincar e Desafio: visualização à esquerda; texto, previsão, meta, controles e feedback à direita.
  No celular, tudo empilhado (texto → previsão → visualização → controles).
- Uma tela pode ter duas partes (Bytes e tipos: variáveis, depois bits e hex): `PlayLayout` com `part`,
  separadas por um divisor. Só a primeira parte tem o `h1` que recebe foco; a segunda usa `h2`.
  Cada parte tem a sua previsão (ids gerados com `useId`) e o seu bloqueio.
- Conceito e Resumo: coluna única com largura máxima de leitura (720px).
- Stepper com rótulos ("1 · Conceito"); setas ← → do teclado trocam de passo.
- Grids de 8 células viram 4 por linha abaixo de 560px. Endereços e índices com no mínimo 12px.

## Trilha (home)

Logo Stackly (3 blocos empilhados: o de cima âmbar, os de baixo teal) + `n/6 concluídos`;
título "Fundamentos"; barra de progresso; cards dos módulos (badge numerado, ou check teal se
concluído); "Próximas fases" com etiqueta **em breve** (sem cadeado).

## Acessibilidade

- Elementos interativos são `<button>` ou `<a href>` reais. Nunca `onClick` em `div`.
- Ícones decorativos com `aria-hidden="true"`; botões só com ícone ganham `aria-label`.
- Contraste mínimo 4.5:1 para texto (os tokens acima passam sobre `bg` e `surface`).
- Foco visível: outline de 2px em `pointer` com offset de 2px.
- `prefers-reduced-motion`: desligue animações de deslocamento e substitua por troca instantânea.
- Toda informação de cor também aparece como texto ou forma (tracejado, rótulo, riscado).

## Movimento (a implementar; o protótipo é estático)

- Deslocamento de elementos no array e religação de setas na linked list: animações curtas (150–250ms).
- Evolução desejada: arrastar a seta `next` com o dedo entre nós, em vez de botões.
