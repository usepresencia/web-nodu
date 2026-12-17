# Pacote `@usepresencia/ui`, desenho

Data: 17/12/2026. Situação: desenho aprovado, **implementação adiada** até a padronização da UI do web-nodu terminar. Issue: [web#41](https://github.com/usepresencia/web-nodu/issues/41). ADR de origem: [0003](../../adr/0003-shell-com-um-painel-por-vez.md).

## Por que

O shell da M01.4 criou componentes do design system dentro do web-nodu porque o pacote compartilhado não existia. Os produtos do ecossistema (NODU e Kontal) usam a mesma estrutura de barra lateral; manter cópias por produto gera divergência e código duplicado. O pacote guarda a estrutura e o comportamento; a identidade visual continua de cada produto.

## Objetivos

- Um pacote `@usepresencia/ui` com os componentes do design system que mais de um produto usa.
- Nomes de componentes e variantes iguais aos do Penpot (convenções 6.2 e 8).
- Nenhuma cópia local desses componentes no web-nodu depois da troca.

## Fora do escopo

- Cores, fontes e marca: ficam no CSS de cada produto.
- Componentes de formulário (`Button`, `Input`, `Label`, `Select`, `Checkbox`, `Textarea`): ficam no web-nodu até a padronização da UI dizer quais são de fato do ecossistema.
- Mudanças no web-kontal.

## Antes de implementar

A UI do web-nodu é padronizada primeiro (componentes e variantes alinhados ao Penpot, sem estilo avulso). Só então os componentes estáveis sobem para o pacote, para o pacote nascer com a forma final e não carregar inconsistências.

## Decisões

| Tema | Decisão |
|---|---|
| Repositório | `usepresencia/ui`, privado, branches `main` e `develop`, no padrão do `auth-sdk` (CI, commitlint, lint, prettier, vitest, CHANGELOG). |
| Publicação | GitHub Packages (`https://npm.pkg.github.com`). O workflow publica quando um push na `main` traz versão ainda não publicada; a `main` só recebe merge do mantenedor. Primeira versão: `0.1.0`. |
| Conteúdo inicial | `Card`, `Avatar` (com `initials`), a barra `Sidebar` (provider, hook `useSidebar`, partes) e o item da barra (`Sidebar/Item`), mais o utilitário `cn`. |
| Item da barra | Recebe `href`, `label`, `icon` e `active` por props; não conhece o tipo de painel da NODU. |
| Estilo | Sem cores no pacote. Classes do Tailwind 4 com tokens semânticos (`bg-sidebar`, `text-sidebar-foreground`, `bg-card` etc.). Cada produto define os valores no próprio CSS e inclui `@source` apontando para o `dist` do pacote. |
| Dependências do produto | `peerDependencies`: `react`, `react-dom`, `next` (a barra usa `next/image` e `usePathname`), `framer-motion`, `lucide-react`. Dependências diretas: `class-variance-authority`, `clsx`, `tailwind-merge`. |
| Build | `tsc` em ESM, como no `auth-sdk`, preservando a diretiva `"use client"` nos arquivos de cliente. Exporta só pelo `index` (sem caminhos internos). |
| Testes | Os testes atuais dos componentes vão junto (Vitest + Testing Library + jsdom). |
| Troca no web-nodu | Numa branch própria: imports passam a vir do pacote, cópias locais e testes duplicados saem, `@source` entra no CSS. Vai para a milestone só depois da versão publicada, porque o CI precisa instalar o pacote. |

## O que fica para quem implementar

- Nome exato dos exports das partes da barra, seguindo o Penpot.
- Estrutura de pastas do pacote (uma pasta por componente, com teste ao lado).
- Script que confere o `"use client"` no `dist`.
