# Protótipos de referência

Telas aprovadas, exportadas do canvas de design. Cada arquivo é uma tela de celular (390×844)
**interativa**: a lógica do protótipo está no bloco `<script type="text/x-dc">` (método `renderVals()`).

| Arquivo | Tela |
|---|---|
| `Main.dc.html` | Trilha (home) |
| `Tipos.dc.html` | 1 · Bytes e tipos |
| `Memoria.dc.html` | 2 · Memória e ponteiros |
| `Array.dc.html` | 3 · Array |
| `LinkedList.dc.html` | 4 · Linked list |
| `StackQueue.dc.html` | 5 · Stack e queue |
| `BuscaBinaria.dc.html` | 6 · Busca binária |

## Como usar

- **Não rode nem copie estes arquivos para o app.** Eles usam um formato próprio do canvas
  (`<x-dc>`, `<sc-for>`, `<sc-if>`, `{{holes}}`, `support.js`) que não existe fora dele.
- Use-os como **especificação**: layout, cores, textos, estados e regras de cada sandbox.
- A lógica de `renderVals()` mistura estado, regra e texto. Ao portar:
  - regra e estado → `src/engines/` (TS puro, com testes)
  - textos → `src/content/`
  - markup → componentes React
- Os estilos inline seguem os tokens de `docs/DESIGN.md`. Converta para variáveis CSS em vez de copiar hex.
- Diferenças conhecidas a corrigir na versão real: setas da linked list fixas (o ideal é arrastar),
  ausência de animações, fontes vindas do Google Fonts (use `@fontsource`).
