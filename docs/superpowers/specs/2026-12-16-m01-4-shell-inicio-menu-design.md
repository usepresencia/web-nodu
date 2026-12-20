# M01.4: shell, início e menu (desenho)

Issue: [web#3](https://github.com/usepresencia/web-nodu/issues/3), tasks T-27 (layout e menu) e T-28 (Início, sem os atrasados). T-29 (contador do Hoje) fica para a M10 e T-30 (Meu perfil) fica para depois, por decisão do dono. Requisitos: RF-013, RF-014. RF-032 (contador de alertas) fica para a M10, com os alertas.

As telas vão direto para o código, como dizem as convenções (seção 1: o Penpot é a fonte de tokens e componentes; telas ficam no código).

## Intenção

Toda tela da NODU passa a viver dentro de uma moldura comum: barra lateral com o painel atual, conteúdo ao lado, a pessoa e a saída no rodapé. Hoje cada tela é solta e o `/inicio` é provisório. A moldura é a base de todas as telas das próximas milestones; por isso vem antes das configurações.

O conteúdo é o do legado (`erp-presencia`: `components/Shell.js`, `Sidebar.js`, `lib/menu.js`, `app/(app)/inicio`), com três mudanças: estrutura do Kontal, identidade visual da NODU e nomes e organização das convenções.

## Decisões do dono

- **Estrutura do Kontal** (`web-kontal/src/lib/_components/shell/*`, `ui/sidebar.tsx`, `lib/navigation.ts`): barra grafite com cabeçalho (símbolo, nome, linha de baixo com seletor), divisor, navegação em seções com título em maiúsculas, rodapé com avatar, nome e sair; recolhida em ícones no computador, abrindo ao passar o mouse; gaveta no celular; conteúdo num painel claro de canto arredondado.
- **Identidade visual da NODU**: a do arquivo Penpot "NODU Design System" (tokens `brand/nodu`, `semantic/nodu`, `foundations`; componentes `Sidebar`, `Sidebar/Item`, `Avatar`, `Card`, `Marca/Símbolo`). Nada do visual do Kontal nem do legado (cores laranja, logo Presencia, tema escuro).
- **Código direto, sem desenhar as telas no Penpot antes**: as telas são montadas com os componentes que o Penpot já tem.
- **Um painel por vez**, como no legado: o seletor do cabeçalho (no Penpot, o lugar de "Empresa Exemplo Ltda ˅") vira o seletor de painel ("Comercial ˅") e a navegação mostra só os itens do painel atual.
- **Organização do frontend**: o que é exclusivo de uma rota fica em `app/<rota>/_components|_utils|_hooks`; o que é compartilhado fica em `lib/_components|_utils|_hooks`. Sem god objects, sem código morto, sem código duplicado.
- **Nomes com sentido**: identificadores em inglês, rotas em português `kebab-case`, textos da interface em português.

## Objetivos

1. Moldura (`AppShell`) em todas as telas de `(app)`, com a barra e o painel atual. `/sem-ambiente` (empresa escolhida que não usa a NODU) sai de `(app)` para `(auth)`, porque não é uma tela da NODU e não deve ganhar a barra; ela continua exigindo a sessão. *(decisão de quem escreveu o desenho)*
2. `/inicio` com o conteúdo do legado na identidade da NODU.
3. Páginas raiz dos painéis (`/comercial`, `/operacional`, `/trafego`) com estado vazio, para o seletor funcionar desde já.
4. Tema do código igual aos tokens do Penpot.

## Fora deste bloco

- Contador de alertas (RF-032) e os itens Hoje, Financeiro, Dashboards, Tarefas e Respostas de alerta: entram com as telas deles (M02 a M10). Nada deles é criado agora, nem componente, nem prop.
- Itens de painel além da página raiz (Leads, Clientes, Boletins...): cada um entra na milestone da sua tela, que também decide a rota.
- Meu perfil (T-30: RF-004, RF-011 e os tokens de API do RF-048, issue [api#12](https://github.com/usepresencia/api-nodu/issues/12)): o dono decidiu não implementar agora. Nada dele é criado: nem rota, nem link, nem Server Action do nome.
- Tema escuro: o Penpot da NODU só tem o claro.
- Pacote `@usepresencia/ui`: ainda não existe; os componentes ficam no web-nodu.

## Não pode acontecer

- Item de menu que leva a uma tela vazia ou inexistente (exceto as páginas raiz dos painéis, que explicam quando o painel chega).
- O web decidir acesso: ele só esconde o que o `/me` já negou. A API continua sendo quem autoriza.
- Cor literal fora do tema, ou cor do Kontal/legado.

## Abordagens consideradas

| Abordagem | Troca | Escolha |
|---|---|---|
| Desenhar as telas no Penpot e depois codificar | Penpot na frente do código; uma rodada de desenho antes | Não |
| Codificar com os componentes do Penpot | Mais rápido; telas desenhadas só no código | **Sim** (dono) |
| Todos os painéis na barra, como seções (Kontal) | Simples; barra longa para quem vê três painéis | Não |
| Um painel por vez com seletor (legado) | Mantém o jeito de trabalhar de quem já usa; barra curta | **Sim** (dono) |

## Como fica

### Moldura

```
┌────────────┬──────────────────────────────────────┐
│ ◆ NODU     │                                      │
│ Comercial˅ │   (conteúdo da rota, até 1600 px)    │
│────────────│                                      │
│ PRINCIPAL  │                                      │
│ ⌂ Início   │                                      │
│ COMERCIAL  │                                      │
│ ▦ Painel   │                                      │
│ CONFIGURAÇÃO                                      │
│ 👥 Usuários │                                      │
│ 📜 Registro │                                      │
│            │                                      │
│────────────│                                      │
│ (AN) Ana ⎋ │                                      │
└────────────┴──────────────────────────────────────┘
```

- **Cabeçalho**: componente `Marca/Símbolo`, "NODU" e, embaixo, o seletor de painel. Com um painel só, mostra o nome sem seta. Sem painel nenhum, mostra o nome do workspace do `/me` (`workspace.name`). O nome da agência não aparece fixo como "Presencia" (RNF-036).
- **Seções**:
  - PRINCIPAL: Início (`/inicio`).
  - Painel atual (título = nome do painel): Painel (raiz do painel). Os demais itens entram nas milestones.
  - CONFIGURAÇÃO: Usuários e acessos (`/config/usuarios`, só Proprietário) e Registro do sistema (`/config/registro`, Proprietário e Estratégico), as mesmas regras que as páginas já aplicam.
  - Seção sem item visível não aparece.
- **Rodapé**: `Avatar` com as iniciais e o nome, sem link (a tela de perfil não existe ainda, e a regra é não ligar a tela inexistente); botão Sair (`logoutAction` existente). Quando o Meu perfil vier, o avatar passa a ligar a ele.
- **Item** (`Sidebar/Item` do Penpot): padrão (texto bege), hover (`sidebar-muted`), ativo (pílula `sidebar-primary` bege com texto grafite, `aria-current="page"`); recolhido mostra só o ícone, com `title`.
- **Larguras**: tokens `layout.sidebar-width` (256) e `layout.sidebar-collapsed-width` (72); conteúdo até `layout.content-max-width` (1600).
- **Celular**: barra no topo com botão de menu, símbolo e nome do painel; a barra lateral abre como gaveta e fecha ao navegar.
- Pastas que abrem e fecham (o legado tem em Ferramentas e Campanhas) não entram agora: nenhum item deste bloco precisa delas. A estrutura de dados aceita `NavGroup` quando a primeira milestone precisar.

### Painel atual

- Quem decide é a barra lateral, no cliente, com `usePathname` (a mesma fonte do item ativo, para os dois nunca divergirem e para a troca de painel por navegação no cliente valer sem recarregar o layout). O layout `(app)` só lê o cookie `nodu-panel` com `cookies()` e o passa como valor inicial; ele não grava nada. Sem mudança no `proxy.ts`. *(decisão de quem escreveu o desenho)*
- Quando a rota pertence a um painel só, a barra grava `nodu-panel` no navegador (`document.cookie`, `path=/`, um ano, `samesite=lax`), como o legado fazia com `setor`.
- `current-panel.ts` é uma função pura: recebe a rota, os painéis liberados e o painel lembrado e devolve o painel atual.
- O painel atual é o único painel cuja navegação é dona da rota.
- Rota de vários painéis, ou de nenhum (Início, Configuração): vale o último painel usado, gravado no cookie `nodu-panel`. Sem cookie válido, o primeiro painel liberado na ordem Comercial, Operacional, Tráfego.
- Painéis liberados: os de `me.panels` diferentes de `null`. A API já zera o painel oculto (`access.policy.ts`), então o web não repete a regra de telas ocultas para painéis.
- O seletor lista os outros painéis liberados ("Ir para Operacional") e leva à raiz do painel.

### Item ativo

- O item ativo é o de rota mais específica entre os itens visíveis: `exact` casa só com a rota igual; os demais casam com a rota igual ou com prefixo `rota/`; `aliases` contam como rotas extras do item (como `casa` no legado).
- Os casos do legado viram testes (ex.: `/comercial` exato não acende em `/comercial/leads`; o alias acende o item).
- O algoritmo é o de `lib/menu.js` do legado (`casaCom`, `itemAtivo`, `painelCasa`): para cada item, o maior prefixo entre `href` e `aliases` que casa; vence o maior. Como os itens deste bloco são poucos, os testes usam uma navegação de exemplo com os itens do legado (Painel exato, Leads com aliases `/comercial/a`, `/comercial/b`, `/comercial/lead`; Entregas `/passagens` em dois painéis) para cobrir os casos que as próximas milestones vão usar.

### Início (`/inicio`)

Conteúdo do legado, com componentes `Card` do Penpot:

- Data por extenso no fuso `America/Sao_Paulo` ("terça-feira, 16 de dezembro"), em maiúsculas pequenas com `muted-foreground`. O laranja do legado não vira `accent`: pelas convenções (7.4), o destaque terracota só vai sobre fundo escuro, e o Início é bege.
- "Bom dia, Ana!" / "Boa tarde" (12h) / "Boa noite" (18h), pelo horário de Brasília, com o primeiro nome.
- Frase de apresentação, sem o nome da agência fixo: "Seu espaço de trabalho: tratamento de leads, operação dos clientes e tráfego pago em um lugar só."
- "Seus painéis": um `Card` por painel liberado, com ícone, nome e descrição, ligando à raiz do painel.
- Sem painel liberado: estado vazio "Seu acesso ainda não foi liberado. Fale com o responsável pelo acesso."
- Os atalhos (Meu dia, Novo lead, Entregas) e "O que está atrasado hoje" entram quando as telas e os alertas existirem.
- Os botões provisórios de hoje (Usuários e acessos, Registro do sistema, Sair) saem: estão na barra.

Descrições dos painéis (do legado `PAINEIS`, em `lib/auth/papeis.js`):

| Painel | Rota | Descrição |
|---|---|---|
| Comercial | `/comercial` | Leads, funil, exames P e U, propostas e passagem. |
| Operacional | `/operacional` | Clientes, contratos, onboarding, exames, planos e portões. |
| Tráfego pago | `/trafego` | Estratégia, campanhas, otimizações e boletins. |

### Páginas raiz dos painéis

`/comercial`, `/operacional`, `/trafego`: título do painel e estado vazio "O painel Comercial chega na próxima etapa da NODU." (ou equivalente por painel). Quem não tem o painel liberado vai para `/inicio`, como no legado (RN-002: sem nível, volta para `/inicio`).

### Tema

`globals.css` passa a ter os valores dos tokens `semantic/nodu` do Penpot. Diferenças hoje: `ring` vira oliva; `sidebar-primary` vira bege e `sidebar-primary-foreground` grafite; `accent-foreground` vira grafite; `card` e `popover` `#F9F7EF`; `muted` e `secondary` `#C5C2AF`; `muted-foreground` `#6B6B65`; `border` e `input` `#BDBAA8`; `sidebar-muted` e `sidebar-border` `#3D3F41`; `destructive-foreground` `#F9F7EF`. O checador de cor literal continua valendo.

## Organização do código

Compartilhado (`lib/`):

- `lib/_utils/navigation/`: arquivos pequenos, uma responsabilidade cada:
  - `panels.ts`: os painéis (chave `sales | operations | traffic`, título, rota raiz, ícone, descrição) e as seções e itens (`NavItem`: `title`, `href`, `icon`, `exact?`, `aliases?`, `ownerOnly?`; `NavGroup` só quando alguém precisar).
  - `active-item.ts`: `findActiveItem` e `panelOwnsPath`.
  - `visible-sections.ts`: filtro pelo `Me` (painéis, papéis).
  - `current-panel.ts`: escolha do painel atual (rota, cookie, painéis liberados).
- `lib/_components/shell/`: `app-shell.tsx`, `sidebar.tsx`, `panel-switcher.tsx`, `nav-item.tsx`, `user-menu.tsx` (rodapé); `lib/_components/ui/sidebar.tsx` (primitivo de desktop e gaveta, como no Kontal); `lib/_components/ui/card.tsx` e `avatar.tsx` (componentes do Penpot com `cva`).
- `lib/_hooks/`: só o que for usado por mais de um componente.

Exclusivo de rota:

- `app/(app)/inicio/_components/` (cartões dos painéis) e `_utils/` (saudação e data, se não forem usadas fora).

Nada é duplicado: o mapa de nomes dos painéis do `/inicio` provisório passa a ter um lugar só (`panels.ts`); o `ROLE_LABELS` continua em `config/usuarios/_utils`, porque só a tela de usuários o usa. O que deixar de ser usado é apagado (o knip passa).

Dependências novas: `lucide-react` e `framer-motion` (as do shell do Kontal).

## Regras das convenções que este bloco aplica

- **ADR** (10.5): as decisões de padrão deste bloco viram `docs/adr/0003-shell-com-um-painel-por-vez.md` no web-nodu: estrutura do Kontal com a identidade da NODU, um painel por vez com o seletor, painel atual e item ativo decididos no cliente pela rota com o cookie `nodu-panel`, navegação filtrada pelo `/me` (o web só esconde o que a API negou), item de menu só quando a tela existe, e os componentes do design system no web-nodu enquanto o `@usepresencia/ui` não existe (o repositório `usepresencia/ui` ainda não foi criado). Uma issue registra a mudança desses componentes para o pacote quando ele existir (6.2 e 8).
- **Componentes** (8): `Card`, `Avatar` e o item da barra com `cva`, usando os nomes das propriedades do Penpot (`Variant` → `variant`, `Size` → `size`) e estados reais (`hover:`, `focus-visible:`, `aria-current`, `disabled:`); padrão, hover, foco visível e desativado em todos; ações assíncronas com carregando (Sair). Ícones lucide, traço 2, nos tamanhos 16, 20 ou 12 (o legado usava 18 e 28; viram 20).
- **Acessibilidade** (8): navegação por teclado na barra, no seletor e na gaveta; `aria-current="page"` no item ativo; `aria-expanded` no seletor e no botão da gaveta; o item ativo não depende só da cor (pílula e peso).
- **Tema** (7.4): nenhuma cor literal fora do `globals.css`; `positive` e `negative` não aparecem neste bloco (não há valores financeiros).
- **Código** (10.1 a 10.4): componentes grandes quebrados em componentes menores; blocos com nome próprio (saudação, data por extenso, iniciais do avatar) viram funções; comentário só em código complexo, nunca explicando decisão (a decisão está na ADR); JSDoc com `@module` e `@author presencia.com.br` em todo arquivo e JSDoc de uma linha em todo export.
- **Testes** (4.4 e 13.2): ao lado do arquivo; citam o requisito quando cobrem uma regra (`it('RF-014: ...')`, `it('RF-013: ...')`, `it('RN-002: ...')`).
- **Escrita** (10.6 e 11): sem travessões; textos no tom das convenções; todo módulo com estado vazio.
- **Commits** (12): só a linha de título, escopo em português (`feat(shell): ...`, `feat(inicio): ...`).

## Fonte dos detalhes visuais

O Penpot é a fonte: na implementação, quem codifica lê pelo Penpot MCP os componentes `Sidebar`, `Sidebar/Item`, `Avatar`, `Card` e `Marca/Símbolo` (tamanhos, raios, espaçamentos, tipografia, variantes) e exporta o SVG do símbolo para `public/brand/` (hoje só existe o logo completo). O código legado (`luizantoniotrx/erp-presencia`, só leitura) é a fonte do conteúdo: textos, itens, regras do menu.

## O que fica com quem implementa

- Ícones lucide de cada item e painel, no traço e tamanhos das convenções (16 · 20 · 12).
- Texto exato das descrições dos painéis e dos estados vazios, partindo do legado e das regras de texto das convenções (seção 11).
- Detalhes de animação do recolher, seguindo o Kontal.
- Testes: navegação (item ativo, filtro, painel atual) com os casos do legado; componentes pelo que a pessoa vê.

## Nota de revisão (M01.5, multiempresa)

O cabeçalho da barra agora guarda o seletor de empresa (`TenantSwitcher`): com uma empresa, só o nome; com várias, um dropdown com as outras, cada uma levando ao login da empresa. O seletor de painel descrito acima saiu do cabeçalho e virou o botão de setor, logo abaixo do divisor: ícone e nome do painel atual com seta, lista "Ir para <Painel>", só com mais de um painel e, recolhida, só o ícone com `title`. Detalhes em `docs/adr/0003-shell-com-um-painel-por-vez.md` e no design da M01.5.
