# Stackly

Revisão interativa de algoritmos e estruturas de dados. Em vez de ler de novo, você mexe na memória,
religa ponteiros e escolhe passos de algoritmos, e vê o que acontece quando erra (segfault, vazamento,
ciclo, underflow).

Projeto pessoal de estudo, não comercial. Sem conta, sem backend, sem analytics.

## Fase 1 · Fundamentos

| Módulo | No Desafio |
|---|---|
| Bytes e tipos | Ocupar exatamente 16 bytes com pelo menos 3 tipos |
| Memória e ponteiros | Chegar a um valor sorteado só por `*p` |
| Array | Inserir mantendo a ordem com o custo mínimo |
| Linked list | Inserir X entre A e B sem perder nós |
| Stack e queue | Escolher a estrutura que sai na ordem pedida |
| Busca binária | Achar o alvo em até 5 tentativas |

Cada módulo segue **Conceito → Brincar → Desafio → Resumo**. Nada é travado. Todo Desafio começa com
uma pergunta de previsão, e a trilha tem um modo **Só resumos** para revisar rápido.

## Rodando localmente

Requer Node 22+.

```bash
npm ci              # instala exatamente o que está no lockfile
npm run dev         # servidor local
npm test            # Vitest em watch (npm test -- --run para rodar uma vez)
npm run typecheck   # tsc --noEmit
npm run build       # tipos + build de produção em dist/
node scripts/serve-dist.mjs   # serve dist/ com os headers do vercel.json, para testar a CSP
```

## Stack

Vite + React + TypeScript (`strict`), Vitest. Dependências de runtime: só `react`, `react-dom` e as
fontes `@fontsource`. Detalhes e decisões em [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Fluxo de branches e deploy

```
feat/* ──PR (squash)──▶ develop ──PR de release (merge commit)──▶ main
                         │                                         │
                  preview fixo na Vercel                    produção na Vercel
```

- Ninguém faz push direto em `main` ou `develop`: tudo entra por PR, com o check **`check`** do CI verde.
- Correções também passam pela `develop`.
- Configuração única do GitHub e da Vercel: [`docs/SETUP.md`](docs/SETUP.md).

## Documentação

- [`docs/PRODUCT.md`](docs/PRODUCT.md): visão, decisões e especificação de cada módulo
- [`docs/DESIGN.md`](docs/DESIGN.md): tokens, componentes, responsividade e acessibilidade
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): engines, conteúdo, persistência, CI e segurança
- [`docs/design-reference/`](docs/design-reference/): protótipos mobile aprovados (referência, não código)
