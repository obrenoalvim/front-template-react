[English](README.md) | Português

# front-template-react

<img src=".github/social-preview.png" alt="front-template-react: React starter, ready to build on." width="860">

[![CI](https://github.com/obrenoalvim/front-template-react/actions/workflows/ci.yml/badge.svg)](https://github.com/obrenoalvim/front-template-react/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Template de front-end pronto para produção: Vite + React 19, TypeScript, Tailwind CSS v4, kit de UI copy-in, i18n, dark mode, formulários e um exemplo de CRUD de referência. Chama o [back-template-fastapi](https://github.com/obrenoalvim/back-template-fastapi) direto do navegador via CORS. Irmão de `front-template-angular`, `front-template-vue` e `front-template-sveltekit`: mesmo checklist, stack e tradeoffs de arquitetura diferentes.

## Conteúdo

- [Stack](#stack)
- [Arquitetura: SPA + CORS, não um BFF](#arquitetura-spa--cors-não-um-bff)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Começando (Docker)](#começando-docker-recomendado)
- [Começando (sem Docker)](#começando-sem-docker)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Auth](#auth)
- [i18n](#i18n)
- [Exemplo de recurso CRUD](#exemplo-de-recurso-crud)
- [SEO](#seo)
- [Testes](#testes)
- [CI/CD](#cicd)
- [Docker](#docker)
- [Scripts](#scripts)
- [Usando como template](#usando-como-template)
- [Notas de design e pegadinhas](#notas-de-design-e-pegadinhas)

## Stack

- [Vite](https://vite.dev) + [React](https://react.dev) 19 + TypeScript
- [Tailwind CSS](https://tailwindcss.com) v4
- Kit de UI copy-in (`src/components/ui`): Button, Input, Card, Dialog, Table com sort/paginação, construído com primitivas [Radix UI](https://www.radix-ui.com) + [tailwind-variants](https://www.tailwind-variants.org). Componentes seus, editáveis.
- [react-router](https://reactrouter.com) 7: rotas locale-aware (`en` sem prefixo, `pt` em `/pt/...`)
- [react-i18next](https://react.i18next.com): i18n, seletor de idioma no header
- Dark mode via um hook `useTheme` pequeno + `localStorage` (sem dependência)
- [sonner](https://sonner.emilkowal.ski): notificações toast pra feedback de auth/formulários
- [Zod](https://zod.dev) v4: valida variáveis de ambiente quando o Vite sobe ou builda (`env.schema.ts`); também sustenta todo schema de formulário (mensagens de erro traduzidas via i18next)
- [react-hook-form](https://react-hook-form.com) + Zod: formulários validados por schema em login/registro/conta/notas
- `src/lib/api-client.ts`: o **único** ponto que fala com o back-template-fastapi, com um único formato de `ApiError` em vez de try/catch espalhado
- [zustand](https://zustand.docs.pmnd.rs): store de auth (ver [Arquitetura](#arquitetura-spa--cors-não-um-bff) pro que é persistido e por quê)
- [TanStack Query](https://tanstack.com/query): cache/loading/retry pra data fetching client-side (exemplo de notas)
- `/health` (servido pelo nginx) pro healthcheck do Docker
- [Vitest](https://vitest.dev) + [Testing Library](https://testing-library.com): testes unitários/componente
- [Playwright](https://playwright.dev): E2E pra troca de idioma e auth. Validação e toast de erro sempre rodam; registro/login/CRUD de notas rodam quando há um backend real com usuário seedado (ver [Testes](#testes))
- [oxlint](https://oxc.rs/docs/guide/usage/linter) + Prettier (com `prettier-plugin-tailwindcss`). oxlint é o padrão do próprio scaffold do Vite (baseado em Rust, rápido); sem ESLint aqui
- Husky + lint-staged: lint/format no commit
- Docker + docker-compose: build estático servido por `nginx-unprivileged`
- GitHub Actions CI: lint/unit/build, build da imagem Docker, e um E2E completo contra um back-template-fastapi real
- SEO: meta/OG/Twitter tags dinâmicas por página + canonical (`src/components/seo.tsx`, API DOM pura; sem precisar de react-helmet numa SPA client-only), helper de JSON-LD, `public/llms.txt`

## Arquitetura: SPA + CORS, não um BFF

Diferente do `front-template-sveltekit` (que faz proxy de toda chamada de backend através do próprio servidor e guarda tokens em cookies httpOnly), este é uma **SPA puramente client-side**. Depois da resposta inicial do `nginx` não existe runtime de servidor nenhum, então não há onde rodar um BFF. Ele chama o `back-template-fastapi` **direto do navegador**, por isso aquele backend tem `CORS_ORIGINS` configurado (diferente do `back-template-spring`, que é BFF-only).

Tradeoff de armazenamento de token, documentado em vez de escondido:

- O **refresh token** é persistido em `localStorage` (`src/store/auth-store.ts`, middleware `persist` do zustand com `partialize`) pra um reload de página não forçar novo login.
- O **access token** fica **só em memória**, nunca escrito em `localStorage`, e é re-derivado via uma chamada silenciosa `POST /auth/refresh` na inicialização do app (`src/App.tsx`). Isso reduz o raio de dano de um XSS comparado a persistir os dois tokens (um access token roubado só vale por poucos segundos), mas um _refresh_ token roubado ainda é totalmente utilizável até ser rotacionado ou seu TTL expirar. Não tem como evitar isso numa SPA pura sem um armazenamento de sessão no servidor.
- Se você precisa da garantia mais forte (tokens nunca tocam `localStorage`/storage legível por JS), isso exige um BFF com cookies httpOnly; veja o `front-template-sveltekit` pra esse padrão.

## Estrutura do projeto

```
src/
  App.tsx                  # rotas (duplicadas en/sem-prefixo + pt-prefixado), sync locale↔i18next, refresh silencioso no boot
  main.tsx                  # providers: QueryClientProvider, BrowserRouter, Toaster
  components/
    ui/                       # kit copy-in, seu, edite à vontade
    site-header.tsx, language-switcher.tsx, locale-link.tsx, theme-toggle.tsx
    protected-route.tsx        # o único guard de rota usado por toda rota protegida
    seo.tsx, json-ld.tsx
  pages/
    home, login, register, forgot-password, reset-password, verify-email
    account, admin, notes         # protegidas
  lib/
    api-client.ts               # único código que fala com o back-template-fastapi
    env.ts, locale.ts, jwt.ts, schemas.ts, utils.ts
  store/
    auth-store.ts                # zustand: tokens, user, login/refresh/logout
  i18n/
    config.ts, locales/en.json, locales/pt.json
tests/
  i18n.e2e.ts, auth.e2e.ts, notes.e2e.ts
```

## Começando (Docker, recomendado)

Precisa de um `back-template-fastapi` rodando com `CORS_ORIGINS` incluindo a origem deste app.

```bash
cp .env.example .env
docker compose up -d --build
```

App: [http://localhost:5174](http://localhost:5174).

## Começando (sem Docker)

```bash
cp .env.example .env   # aponte VITE_API_URL pro seu backend
npm install
npm run dev
```

## Variáveis de ambiente

Veja `.env.example` pra lista completa e comentada.

| Variável                                     | Obrigatória | Propósito                                                                                                           |
| -------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_URL`                               | não         | URL base do back-template-fastapi. Chamada direto do navegador, então **é** pública. Padrão `http://localhost:8082` |
| `VITE_SITE_URL`                              | não         | URL pública deste app, usada em links canonical e tags OG. Padrão `http://localhost:5173`                           |
| `DOCKER_VITE_API_URL`/`DOCKER_VITE_SITE_URL` | só Docker   | Embutidas no bundle JS no momento do **build da imagem** (variáveis do Vite não mudam depois que a imagem existe)   |

`env.schema.ts` valida `VITE_API_URL`/`VITE_SITE_URL` com Zod quando o `vite`, o `vite build` ou os testes carregam o `vite.config.ts`; `src/lib/env.ts` só expõe os valores.

## Auth

Fluxo completo contra os endpoints `/auth/*` do FastAPI, chamados direto do navegador:

- `/register`, `/login`: email/senha
- `/verify-email?token=...`, `/forgot-password`, `/reset-password?token=...`
- `/account`: trocar senha, excluir conta (protegida)
- `/admin`: página de exemplo admin-only, condicionada no `role` do access token decodificado (só uma dica pra UI; a dependency `require_admin` do `back-template-fastapi` é a checagem de verdade, revalidada no servidor a cada chamada)
- `src/components/protected-route.tsx`: o único guard de rota usado por toda rota protegida. **Não** dispara seu próprio refresh de token (ver [Notas de design](#notas-de-design-e-pegadinhas) pra entender por que isso já foi um bug de verdade)
- `src/store/auth-store.ts`: atualiza silenciosamente o access token na inicialização do app se houver um refresh token mas nenhuma sessão carregada ainda

## i18n

Locales ficam em `src/i18n/locales/en.json` / `pt.json`. `en` é o padrão e sem prefixo (`/login`); `pt` é prefixado (`/pt/login`). `src/App.tsx` renderiza a árvore de rotas duas vezes (uma por prefixo) e sincroniza o idioma ativo do `i18next` com `location.pathname` a cada navegação via `useEffect`. `src/components/locale-link.tsx` envolve o `Link` do react-router pra prefixar automaticamente os hrefs com o locale atual; sempre use ele em vez do `Link` cru do router pra navegação interna. `src/lib/schemas.ts` exporta **funções fábrica** de schema (`loginSchema(t)`, não um schema estático) pra que as mensagens de erro do Zod venham da instância atual do `i18next`, não fixadas no carregamento do módulo.

## Exemplo de recurso CRUD

`/notes` (`src/pages/notes.tsx`) é uma implementação de referência completa: `/api/notes` do FastAPI → `apiFetch` → TanStack Query → uma `Table` com sort/paginação. Copie esse formato pra sua primeira feature de verdade, depois apague `/notes` quando não precisar mais da referência.

## SEO

`src/components/seo.tsx` seta `document.title`, meta description, link canonical e tags OG/Twitter por página imperativamente via API DOM direta (sem precisar de `react-helmet-async`; não tem SSR aqui, então uma abstração tipo Helmet não traz nada que `useEffect` + `document.head` já não resolva). `src/components/json-ld.tsx` adiciona/remove um `<script>` de JSON-LD por página. `public/llms.txt` dá a agentes de IA/ferramentas de IDE um resumo curto e estruturado do projeto. Não tem `sitemap.xml`/`robots.txt` gerados no servidor aqui (uma SPA estática não tem servidor pra gerar a partir dele). Pra qualquer um dos dois, adicione um pequeno script de build que escreve eles em `public/` antes do `vite build`, ou sirva como arquivos estáticos direto.

## Testes

- **Unitário/componente** (`npm run test:unit`): Vitest + Testing Library. `src/lib/schemas.test.ts` (lógica de validação pura) e `src/components/ui/table.test.tsx` (comportamento de sort) são os exemplos.
- **E2E** (`npm run test:e2e`): Playwright, `workers: 1` de propósito, porque o backend limita `/auth/login` e `/auth/register` a 5 req/min/IP; workers paralelos estourariam esse limite e deixariam testes não relacionados instáveis.
  - `tests/i18n.e2e.ts`: troca o locale pelo header, checa conteúdo traduzido e o prefixo da URL
  - `tests/auth.e2e.ts`: validação client-side e toast de login falho sempre rodam (sem precisar de backend); registro/login-com-usuário-seedado só rodam quando `E2E_TEST_EMAIL`/`E2E_TEST_PASSWORD` estão setados (ver job de CI abaixo)
  - `tests/notes.e2e.ts`: cria/edita/exclui uma nota, condicionado do mesmo jeito
  - `playwright.config.ts` reaproveita um dev server já rodando localmente (`reuseExistingServer`) ou builda+sobe um sozinho em CI

Pra rodar os testes condicionados localmente: suba o back-template-fastapi com `CORS_ORIGINS` incluindo `http://localhost:5173`, registre um usuário, verifique-o (modo dev loga o token de verificação no console do FastAPI em vez de enviar email), depois `E2E_TEST_EMAIL=... E2E_TEST_PASSWORD=... npm run test:e2e`.

## CI/CD

`.github/workflows/ci.yml` roda três jobs a cada push/PR:

1. **build**: `npm ci`, `npm audit`, lint (oxlint + Prettier), testes unitários, `npm run build`
2. **docker**: builda a imagem de produção (`docker/build-push-action`, sem push) pra pegar quebra no Dockerfile cedo
3. **e2e**: faz checkout do `back-template-fastapi` junto com este repo, sobe ele via seu próprio `docker compose` com `CORS_ORIGINS` apontando pro preview server do CI, registra+verifica via SQL um usuário de teste, depois roda a suíte Playwright completa contra um app buildado e em preview

Dependabot (`.github/dependabot.yml`) checa npm, GitHub Actions e o Dockerfile semanalmente.

## Docker

- `Dockerfile`: multi-stage (`deps` → `build` → `runtime`). O estágio de runtime é o `nginxinc/nginx-unprivileged` servindo o build estático `dist/`; não tem runtime Node nenhum na imagem final.
- `docker/nginx.conf`: fallback de SPA (`try_files ... /index.html`) pra rotas client-side sobreviverem a um refresh, `/health` pro healthcheck, headers de cache longo pros assets com hash.
- `docker-compose.yml`: um único serviço `app`. `VITE_API_URL`/`VITE_SITE_URL` são passados como **build args** (`DOCKER_VITE_API_URL`/`DOCKER_VITE_SITE_URL` em `.env`), não como ambiente de runtime; ver [Notas de design](#notas-de-design-e-pegadinhas).

## Scripts

| Script              | Propósito                      |
| ------------------- | ------------------------------ |
| `npm run dev`       | Inicia o dev server            |
| `npm run build`     | Build de produção              |
| `npm run preview`   | Preview do build de produção   |
| `npm run lint`      | oxlint + check do Prettier     |
| `npm run format`    | Formata com Prettier           |
| `npm run test:unit` | Vitest (unitário + componente) |
| `npm run test:e2e`  | Playwright E2E                 |
| `npm test`          | `test:unit` depois `test:e2e`  |

## Usando como template

1. Clique em "Use this template" no GitHub
2. Atualize o nome no `package.json` e este README
3. `cp .env.example .env`, defina `VITE_API_URL` pro seu backend (e adicione a origem deste app no `CORS_ORIGINS` daquele backend)
4. `npm install && npm run dev`
5. Apague `/notes` depois de copiar o padrão pra sua primeira feature
6. Adicione/remova locales em `src/i18n/locales/` + no array `locales` de `src/i18n/config.ts`

## Notas de design e pegadinhas

- **Duplicação de rotas por locale precisa de um efeito de sincronização explícito**: renderizar a árvore de rotas duas vezes (`/login` e `/pt/login`) faz as duas URLs resolverem pra uma página, mas nada muda o idioma ativo do `i18next` só porque a URL mudou. Um `useEffect` em `App.tsx` observando `location.pathname` e chamando `i18n.changeLanguage()` é necessário, senão `/pt/login` renderiza em inglês. É a mesma classe de bug da strategy `"url"` ausente do Paraglide no `front-template-sveltekit`: roteamento com prefixo de locale sempre precisa de _algo_ que resolva ativamente o prefixo pro estado do runtime de i18n. Nunca é automático.
- **Dois componentes atualizando a sessão de forma independente entraram em corrida**: a primeira versão tinha tanto `App.tsx` quanto `ProtectedRoute` chamando `refresh()` no mount. Como os refresh tokens são rotacionados (o antigo é apagado no servidor no instante em que um novo é emitido), a segunda chamada concorrente usou um token já morto e foi rejeitada, apagando a sessão que a primeira chamada tinha acabado de restaurar com sucesso. Corrigido fazendo `App.tsx` ser o único lugar que dispara um refresh no boot; `ProtectedRoute` só _espera_ nesse estado compartilhado e nunca chama `refresh()` ele mesmo.
- **O título de um dialog não pode ser igual ao label de um campo**: o dialog de editar nota originalmente reaproveitava a chave de tradução "Title" tanto pro cabeçalho do dialog (`<Dialog title="Title">`) quanto pro `<Label>` do campo de título da nota. O `Dialog.Content` do Radix conecta `aria-labelledby` a esse cabeçalho, então o nome acessível do próprio dialog também virou "Title", e `getByLabel('Title')` (e qualquer leitor de tela) encontrava dois elementos batendo. Dê ao container um nome distinto (`notes_edit` = "Edit note") de qualquer label de campo dentro dele.
- **Variáveis `VITE_*` são de compile-time, não runtime**: diferente do `$env/dynamic/private` do `front-template-sveltekit`, uma SPA Vite embute `import.meta.env.VITE_*` no bundle JS no momento do `vite build`. O estágio `build` do Dockerfile recebe elas como `ARG`s; mudar elas depois que a imagem foi buildada não faz nada. Precisa rebuildar.
