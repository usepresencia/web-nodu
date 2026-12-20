# web-nodu

Frontend da **NODU by Presencia**: gestão de agência com os painéis Comercial, Operacional e Tráfego pago e o portal do cliente. Next.js 16 (App Router) como BFF, React 19, TypeScript `strict` e Tailwind CSS 4, no padrão do `convencoes.md` (referência: `web-kontal`).

Substitui as telas do ERP legado (`luizantoniotrx/erp-presencia`). A API é a [api-nodu](https://github.com/usepresencia/api-nodu), onde ficam o [plano de migração](https://github.com/usepresencia/api-nodu/blob/develop/docs/plano-de-migracao.md), o [registro mestre de requisitos](https://github.com/usepresencia/api-nodu/blob/develop/docs/requisitos.md) e o [levantamento do legado](https://github.com/usepresencia/api-nodu/tree/develop/docs/legado). Quadro: [NODU: Reescrita do ERP](https://github.com/orgs/usepresencia/projects/7).

## Situação

Login pelo login central (sessão no Redis), páginas de acesso, sessão encerrada e erro, início provisório, tela de carregamento com o símbolo animado, rota de saúde e checagem de tokens. Shell, administração de usuários e os painéis chegam pelas próximas etapas das milestones.

## Arquitetura de pastas

```
src/
  app/
    (auth)/                          entrada: convites, acesso negado, sem ambiente
    (app)/<rota>/
      _components/ _utils/ _hooks/   exclusivo da rota
    (dev)/design                     conferência do tema (só em desenvolvimento)
    api/auth/                        login e callback no auth
    c/[codigo]/                      portal do cliente por link (ADR 0002)
  actions/                           Server Actions (tudo que escreve na API)
  config/                            env.server.ts e env.client.ts (zod)
  lib/
    _components/ _utils/ _hooks/     compartilhado entre rotas
    api/                             cliente server-only + schemas zod das respostas
    auth/ security/                  sessão, CSP, cabeçalhos
  proxy.ts
```

Exclusivo de uma rota fica em `app/<rota>/_*`; usado por mais de uma rota vai para `lib/_*`; usado por mais de um produto vai para um pacote `@usepresencia/*`.

## Rodando localmente

O login usa o login central local: o `api-auth-presencia` (emuladores do Firebase e a API) e o `web-auth-presencia` em `http://localhost:3340`, com o produto `nodu` cadastrado no catálogo `products/{produto}` do Firestore do emulador (`node scripts/products.mjs save` no `api-auth-presencia`, com retorno em `http://localhost:3000`). O segredo que o cadastro gera vai em `AUTH_CLIENT_SECRET`. A [api-nodu](https://github.com/usepresencia/api-nodu) precisa estar rodando em `http://localhost:3333`.

```bash
cp .env.example .env.local   # preencha AUTH_CLIENT_SECRET e SESSION_KEY (openssl rand -base64 32)
docker compose up -d redis
npm install
npm run dev                  # http://localhost:3000
```

Depois de entrar sem uma página pedida, a pessoa vai para a tela de produtos do login central (`<AUTH_ISSUER>/produtos`), de onde abre a NODU. Perfil com acesso não liberado vai para `/acesso-negado`.

A tela **Usuários e acessos** (`/config/usuarios`, só proprietário) convida pessoas e muda o vínculo delas pela API de gestão de acesso do login central, com as credenciais do client `web-nodu` (`AUTH_CLIENT_ID` e `AUTH_CLIENT_SECRET`) e o token da pessoa logada; a empresa é a da sessão (`workspace` do `/me`): a sessão é presa a uma empresa e trocar de empresa é um novo login nela (`/api/auth/login?empresa=<id>`), com a última empresa lembrada no cookie `nodu-tenant`. O auth decide primeiro (último proprietário, o próprio acesso); só depois a api-nodu grava papéis, situação e telas ocultas.

Para instalar pacotes `@usepresencia/*`, defina `NODE_AUTH_TOKEN` com escopo `read:packages`.

## Tema e tokens

O tema fica em `src/app/globals.css` em duas camadas: marca NODU (grafite `#27292B`, bege `#EDE8D0`, terracota `#E35336`, oliva `#636B2F`), único lugar com cor literal, e semântica compartilhada (`bg-background`, `text-primary`...), com os nomes do Penpot. Fonte Outfit (`design-system/tipografia`). O `npm run lint` roda `scripts/check-tokens.ts` e falha com qualquer cor fora do tema. As cores de estado são provisórias.

## Qualidade

`npm run lint`, `npm run typecheck`, `npm test`, `npm run knip` e `npm run format:check` rodam no CI, junto com o build e `npm audit --omit=dev --audit-level=high`.

## Como contribuir

- Branch por milestone a partir de `develop`: `milestone/<numero>-<nome>`; o PR só é aberto quando a milestone fecha, de `milestone/...` para `develop`.
- Commits com `npm run commit`: Conventional Commits, só a linha de título, escopo em português. O `commitlint` barra corpo, rodapé e travessões.
- `develop` → `main` na publicação; `npm run release` gera a versão e o `CHANGELOG.md`.

## Deploy

O CD publica a imagem no GHCR e atualiza a VPS depois do CI na `main`. Ele só roda com a variável `DEPLOY_ENABLED=true` e os secrets `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY` e `APP_DOMAIN`.
