# Arquitetura

## Princípios

- **Simples e estático.** Um SPA sem backend, servido por CDN.
- **Lógica pura, UI fina.** Engines determinísticas e testáveis; React só desenha e despacha.
- **Conteúdo como dados.** Módulos novos entram por configuração, não por infraestrutura nova.
- **Seguro por padrão,** mesmo sem servidor.

## Estrutura de pastas

```
src/
  engines/        # TS puro, sem React/DOM, cada uma com *.test.ts
    types.ts      # EngineResult, hex()
    bytes.ts  bits.ts  memory.ts  array.ts  linkedList.ts  stackQueue.ts  binarySearch.ts
  content/        # textos, metas, perguntas de previsão, resumos e textos de feedback
    moduleIds.ts  # ids e ordem da trilha (fonte única para rota e storage)
    types.ts      # schema do conteúdo (Rich, Visual, Extra, Step...)
    modules.ts    # registro dos módulos
    tipos.ts  memoria.ts  array.ts  linkedList.ts  stackQueue.ts  buscaBinaria.ts
  components/     # design system: Button, Tag, Cell, GoalCard, PredictionCard, FeedbackLine...
  flow/           # ModuleFlow, StepperHeader, FooterNav, PlayLayout, ConceptView, SummaryView
  modules/        # sandboxes (Brincar/Desafio) de cada módulo + registry.ts
  pages/          # Trail, SummaryPage, NotFound, AppHeader
  storage/        # progress.ts (parse defensivo) + useProgress
  lib/            # route.ts (hash), useEngine, random (Rng injetável)
  styles/         # tokens.css, base.css, components.css, screens.css
```

## Contrato das engines

Toda engine segue o mesmo formato: estado imutável, ações discriminadas, eventos tipados.

```ts
// src/engines/types.ts
export type EngineResult<S, E> = { state: S; events: E[] };

export interface Engine<S, A, E> {
  initial(): S;
  reduce(state: S, action: A): EngineResult<S, E>;
}
```

Exemplo (o desafio da linked list):

```ts
// src/engines/linkedList.ts
export type NodeId = 'A' | 'B' | 'C' | 'X';

export type InsertState = {
  next: Record<NodeId, NodeId | null>; // ponteiros next
  head: NodeId;
};

export type InsertAction =
  | { type: 'set-x-next-to-a-next' }
  | { type: 'set-a-next-to-x' };

export type InsertEvent =
  | { type: 'linked'; from: NodeId; to: NodeId | null }
  | { type: 'leak'; lost: NodeId[] }
  | { type: 'cycle'; at: NodeId }
  | { type: 'solved' };

export function initialInsert(): InsertState {
  return { head: 'A', next: { A: 'B', B: 'C', C: null, X: null } };
}

/** Nós alcançáveis a partir do head, parando em ciclo. */
export function reachable(s: InsertState): NodeId[] {
  const seen: NodeId[] = [];
  let cur: NodeId | null = s.head;
  while (cur !== null && !seen.includes(cur)) {
    seen.push(cur);
    cur = s.next[cur];
  }
  return seen;
}
```

Regras:
- `reduce` nunca muta o estado recebido.
- Nada de `Math.random()` dentro da engine: a busca binária recebe o alvo por ação (`{ type: 'new-target', index }`) e a UI sorteia.
- Leak e ciclo são **calculados** a partir do grafo de ponteiros (alcançabilidade), não hardcoded por ordem de cliques. Assim a engine continua correta quando vier o arrastar-setas.
- A UI traduz eventos em texto via `src/content/`.

### Casos de teste mínimos

| Engine | Testes |
|---|---|
| bytes | aloca no primeiro byte livre; tamanhos 1/4/8/3; recusa sem espaço; desafio exige 16 bytes e ≥3 tipos |
| memory | `*p` com NULL emite `null-dereference` e não muda o estado; `*p *= 2` altera só a célula apontada; desafio 0x04 = 14 |
| array | ler fora do tamanho = evento de erro; inserir no índice i desloca `len - i`; inserir no fim desloca 0; cheio recusa; desafio = 8 itens com 0 deslocamentos |
| linkedList | percorrer: 3 passos até NULL, avançar em NULL = erro. Inserir: ordem certa resolve; ordem errada gera leak [B, C]; ordem errada + religar gera ciclo em X |
| stackQueue | LIFO vs FIFO; overflow em 5; underflow no vazio; desafio só com queue gera 1,2,3 |
| binarySearch | sempre acha em ≤ 5 tentativas escolhendo o meio, **para todos os 16 alvos**; descarte correto de `lo`/`hi`; desafio falha na 5ª tentativa errada |

## Fluxo de um módulo

`ModuleFlow` recebe a definição do módulo (em `content/`) e controla o passo atual:

```ts
type Step =
  | { kind: 'concept'; slideId: string }
  | { kind: 'play' }
  | { kind: 'challenge' }
  | { kind: 'summary' };
```

- A navegação é livre (qualquer passo, a qualquer momento).
- Trocar de passo reinicia o estado do sandbox.
- O Desafio abre com a pergunta de previsão; o tabuleiro fica `inert` até a resposta.
- "Concluir módulo" (no Resumo) grava o id em `concluidos`. Nada mais é persistido.
- O que o usuário provocou (NULL, leak, underflow...) fica só na memória da sessão, para o Resumo citar.

## Persistência

- Chave `stackly:progress` em `localStorage`, valor versionado: `{"v":1,"concluidos":["tipos","array"]}`.
- **Valide ao ler**: JSON inválido, versão desconhecida, tipo errado ou valor grande demais (> 4 KB)
  viram progresso vazio; ids desconhecidos são descartados um a um. Type guard manual, sem dependência.
- Leitura e escrita em `try/catch` (modo privado do Safari e storage bloqueado lançam exceção).
- Nada sensível, nada pessoal, sem datas e sem acertos/erros.

## Rotas

Hash routing (`#/`, `#/resumos`, `#/resumo/:id`, `#/m/:id/:passo`). Funciona em hospedagem estática
sem rewrite, e cada passo tem URL própria (voltar do navegador funciona). `parseHash` valida id e passo;
o resto vira 404.

## PWA (adiado)

Por ora só há `manifest.webmanifest` (permite "Adicionar à Tela de Início"). O service worker
(`vite-plugin-pwa`) ficou para depois: traz várias dependências transitivas (workbox) e não é necessário
para validar a Fase 1. Ao ligar, revisar `worker-src` na CSP.

## Deploy e CI

- **Fluxo:** `feat/*` → PR para `develop` (squash) → PR de release `develop` → `main` (merge commit).
  Sem push direto em nenhuma das duas. Correções também passam pela `develop` (sem hotfix direto na main).
- **Vercel:** integração nativa com o GitHub, sem token no repositório. Production Branch = `main`;
  a `develop` tem URL fixa de preview (ambiente de release). Cada PR ganha um preview próprio.
- **CI** (`.github/workflows/ci.yml`, job `check`): `npm ci`, tipos, guarda contra `any` e sinks de HTML,
  Vitest, build e `npm audit --audit-level=high`. Roda em PR e push para `develop` e `main`, e falha se
  um PR para a `main` não vier da `develop`. O status exigido nos rulesets é **`check`**.
- Passos manuais (rulesets, Vercel): `docs/SETUP.md`.
- Plano Vercel Hobby: só uso pessoal e não comercial.

## Segurança

- `vercel.json`: CSP `default-src 'none'` com `'self'` só para script, style, font, img, connect e
  manifest; sem `'unsafe-inline'`; `frame-ancestors 'none'`, `base-uri 'none'`, `form-action 'none'`,
  `object-src 'none'`. Mais `nosniff`, `X-Frame-Options`, HSTS, COOP, CORP, `Referrer-Policy` e
  `Permissions-Policy`.
- Para a CSP valer sem exceções: nenhum `style=` inline (larguras dinâmicas via atributo SVG ou
  `data-*`), nenhum asset embutido como `data:` (`assetsInlineLimit: 0`), fontes locais via `@fontsource`.
- Testar a CSP localmente: `npm run build && node scripts/serve-dist.mjs` serve `dist/` com os mesmos
  headers do `vercel.json`; abra o console e procure violações.
- Sem `dangerouslySetInnerHTML`, `innerHTML`, `eval` ou scripts de terceiros (o CI verifica).
- Texto com ênfase é dado estruturado (`Rich`) renderizado como elementos React.
- Nunca coloque segredo em variável `VITE_*`: vai para o bundle público. O app não usa nenhuma.
- Dependências mínimas e fixadas; lockfile versionado; Dependabot mensal e agrupado.
