# Configuração única (GitHub e Vercel)

Passos que precisam ser feitos à mão no painel. Ordem recomendada: primeiro o CI verde na `develop`,
depois os rulesets (exigir um check que nunca rodou bloqueia todo merge).

## 1. GitHub · Settings → General

- **Default branch:** `develop` (novos PRs passam a apontar para ela).
- **Pull Requests:** marque *Allow merge commits* e *Allow squash merging*; desmarque *Allow rebase merging*.
- Marque **Automatically delete head branches**.

## 2. GitHub · Settings → Rules → Rulesets

Crie dois rulesets do tipo *Branch*, com **Enforcement: Active** e **Bypass list vazia**
(sem incluir a sua conta, senão "sem push direto" vira só uma sugestão).

| Regra | `main` | `develop` |
|---|---|---|
| Target branches | `main` | `develop` |
| Restrict deletions | ✓ | ✓ |
| Block force pushes | ✓ | ✓ |
| Require a pull request before merging | ✓, 0 aprovações | ✓, 0 aprovações |
| Allowed merge methods | só **Merge** | só **Squash** |
| Require status checks to pass | ✓, adicione **`check`** | ✓, adicione **`check`** |
| Require branches to be up to date | desligado | desligado |
| Require linear history | desligado (merge commit) | ✓ |

O nome do status é **`check`** (o nome do job em `.github/workflows/ci.yml`; na interface aparece como
"CI / check"). Ele só aparece na busca do ruleset depois de rodar pelo menos uma vez, por isso o PR da
Fase 1 vem antes desta etapa.

## 3. GitHub · Settings → Code security

- **Secret scanning** e **Push protection**: ligados (grátis em repositório público).
- **Dependabot alerts**: ligado. As atualizações já estão em `.github/dependabot.yml` (mensal, agrupado, para a `develop`).
- **CodeQL** (*Default setup*): opcional e informativo no começo.

## 4. Vercel (plano Hobby)

1. **Add New → Project → Import** `LivHelen12/stackly`. Na GitHub App da Vercel, dê acesso só a este repositório.
2. Framework: **Vite** (o `vercel.json` já define `npm ci`, `npm run build` e `dist`). Nenhuma variável de ambiente.
3. **Settings → Git → Production Branch:** `main`.
4. A `develop` ganha URL fixa automaticamente (`<projeto>-git-develop-<conta>.vercel.app`). Para um nome
   mais curto: **Settings → Domains → Add**, e atribua o domínio à Git branch `develop`.
5. **Settings → General → Vercel Toolbar:** desligue para previews e produção. O toolbar carrega script de
   `vercel.live`, que a CSP bloqueia de propósito (não afrouxe a CSP por causa dele).
6. **Settings → Deployment Protection:** mantenha a proteção dos previews e a autorização para PRs de forks.

## 5. Conferir

- No preview da `develop`, abra o console do navegador: não deve haver erro de CSP.
- `curl -sI https://<url-da-develop>` deve mostrar `content-security-policy`, `x-frame-options` etc.
- Tente `git push origin main` direto: deve ser recusado.
- Um PR `feat/*` → `develop` → `main` deve terminar em produção.
