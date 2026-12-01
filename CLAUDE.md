# Stackly

App web responsivo (mobile-first) para **revisar fundamentos de computação já estudados**: memória,
ponteiros, estruturas de dados e algoritmos, com visualizações interativas onde o usuário monta, quebra
e conserta as coisas. Não há escrita de código pelo usuário. Mais tarde virá uma trilha de cybersegurança.

**Contexto:** projeto pessoal, para estudo e diversão. Não é comercial. Otimize para
aprendizado, clareza e manutenção, não para escala ou monetização.

## Leia antes de implementar

| Documento | Conteúdo |
|---|---|
| `docs/PRODUCT.md` | Visão, decisões já tomadas, especificação de cada módulo da Fase 1 |
| `docs/DESIGN.md` | Tokens visuais, componentes, padrões de tela, acessibilidade |
| `docs/ARCHITECTURE.md` | Stack, estrutura de pastas, contrato das engines, persistência, deploy, segurança |
| `docs/design-reference/` | Protótipos interativos aprovados (HTML). Fonte da verdade visual e de comportamento |

## Stack

- Vite + React + TypeScript (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`)
- Vitest para testes (ambiente node; telas testadas com `renderToString`)
- Sem `@vitejs/plugin-react` (o Vite já compila TSX) e sem roteador (hash routing em `src/lib/route.ts`)
- Persistência: `localStorage`, só `{"v":1,"concluidos":[...]}` (ver `src/storage/progress.ts`)
- PWA: só manifest por enquanto; service worker adiado
- Deploy: Vercel (plano Hobby) com integração nativa do GitHub; CI no GitHub Actions (job `check`)
- **Sem backend.** Não adicione servidor, banco, autenticação ou analytics de terceiros sem pedido explícito.

## Regras de código

1. **Engine separada da UI.** Toda lógica de estrutura/algoritmo vive em `src/engines/` como
   TypeScript puro: sem React, sem DOM, sem `Date.now()`/`Math.random()` direto (injete se precisar).
   Contrato: `reduce(state, action) → { state, events }`. A UI só despacha ações e desenha o estado.
2. **Toda engine tem testes** cobrindo caminho feliz, casos de borda e os erros que o jogo ensina
   (NULL, overflow, underflow, vazamento, ciclo).
3. **Sem `any`.** Use tipos discriminados para ações e eventos. Se algo precisar de `unknown`, valide.
4. **Conteúdo como dados.** Textos dos slides, metas dos desafios e resumos ficam em `src/content/`,
   não espalhados em componentes. Adicionar um módulo novo não deve exigir mudar a infraestrutura.
5. **Feedback como eventos tipados**, não strings montadas na engine. A engine emite
   `{ type: 'null-dereference' }`; a camada de conteúdo decide o texto.
6. **Dependências:** só adicione com justificativa. Prefira a plataforma e o que já existe no projeto.
7. Respeite o escopo pedido. Não refatore nem "melhore" partes fora da tarefa.

## Regras de produto (não mude sem perguntar)

- **Nada é travado.** Qualquer módulo e qualquer passo podem ser acessados a qualquer momento.
  Progresso é registro informativo, nunca permissão.
- Cada módulo segue o fluxo: **Conceito (1–3 slides) → Brincar → Desafio → Resumo**.
- Uma ideia e um visual por slide de conceito. O "quando usar / cuidados" fica no Resumo, depois da prática.
- O erro é parte da lição: estados de erro (segfault, leak, ciclo) são mostrados, não bloqueados.

## Segurança

- Headers de segurança em `vercel.json` (CSP restritiva, `nosniff`, `frame-ancestors 'none'`).
- Nunca use `dangerouslySetInnerHTML` com conteúdo dinâmico.
- Fontes servidas localmente (`@fontsource`), sem requisições a terceiros. Assets nunca como `data:`.
- Todo dado lido do storage ou da URL é não confiável: valide antes de usar.
- Teste a CSP com `npm run build && node scripts/serve-dist.mjs` antes de mexer em headers ou assets.
- Trilha futura de cybersegurança: **tudo simulado no client**. Nunca execute código do usuário
  em servidor nem gere payloads reais.

## Fluxo de git

- Trabalhe em `feat/*` (ou `fix/*`, `chore/*`) a partir da `develop` e abra PR para a `develop` (squash).
- Release: PR `develop` → `main` (merge commit). **Nunca** faça push direto em `main` ou `develop`.
- Antes de abrir PR: `npm run typecheck && npm test -- --run && npm run build`.

## Design system

- Cores, fontes, raios e espaços só via variáveis de `src/styles/tokens.css`. Nada de hex solto.
- Reuse `src/components/` (Button, Tag, Cell, GoalCard, PredictionCard, FeedbackLine, Panel...) antes de criar outro.
- Brincar e Desafio usam `PlayLayout` (visualização à esquerda no desktop, empilhado no celular).
- Sem `style=` inline (a CSP bloqueia): use classes, `data-*` ou atributos SVG.

## Comandos

```bash
npm run dev        # servidor local
npm test           # Vitest em watch
npm test -- --run  # Vitest uma vez (CI)
npm run typecheck  # checagem de tipos
npm run build      # tipos + build de produção em dist/
```

## Definition of Done

- Tipos passam, testes passam, build passa.
- Engine nova ou alterada tem testes.
- Tela nova confere com `docs/design-reference/` e com as regras de acessibilidade de `docs/DESIGN.md`.
- Funciona em largura de celular (390px) e no desktop.
