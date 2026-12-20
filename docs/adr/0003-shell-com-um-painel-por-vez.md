# 0003. Shell com um painel por vez

## Contexto

Toda tela da área logada precisa de uma moldura comum. O legado mostra um painel por vez (Comercial, Operacional ou Tráfego pago), com um seletor e o último painel lembrado em cookie. O Kontal já tem a estrutura de barra lateral do ecossistema. A identidade visual da NODU está no arquivo NODU Design System do Penpot. O pacote `@usepresencia/ui` ainda não existe.

## Decisão

- A barra lateral segue a estrutura do Kontal (cabeçalho com símbolo, nome e seletor de empresa; seções com título em maiúsculas; rodapé com a pessoa e o Sair; recolhida em ícones no computador e gaveta no celular), com a identidade visual da NODU do Penpot.
- Um painel por vez: o botão de setor, logo abaixo do divisor do cabeçalho, troca o painel e a navegação mostra só os itens do painel atual. O botão só aparece para quem tem mais de um painel; recolhida, a barra mostra só o ícone, com `title`.
- O cabeçalho guarda o seletor de empresa (multiempresa, M01.5): com uma empresa, só o nome; com várias, um dropdown cujas opções levam ao login da empresa escolhida. O seletor de painel deixou o cabeçalho e virou o botão de setor.
- O painel atual e o item ativo são decididos no cliente pela rota. O painel dono da rota é gravado no cookie `nodu-panel` pelo navegador; em rotas de nenhum ou de vários painéis vale o último painel usado e, sem ele, o primeiro liberado.
- A navegação é filtrada pelo `/me`: o web só esconde o que a API já negou, e a API continua sendo quem autoriza.
- Item de menu só entra quando a tela existe.
- Os componentes do design system (`Card`, `Avatar`, a barra e o item da barra) ficam no web-nodu enquanto o `@usepresencia/ui` não existe; a mudança para o pacote está na [issue web#41](https://github.com/usepresencia/web-nodu/issues/41).

## Consequências

- Cada milestone que cria uma tela acrescenta o item ao painel em `lib/_utils/navigation/panels.ts`, com `exact`, `aliases` e `roles` quando precisar.
- O layout da área logada só lê o cookie; nada no `proxy.ts` depende do painel.
- O avatar do rodapé não é link enquanto a tela de perfil não existir.

## Status

Aceita (16/12/2026). Revisada em 16/12/2026 (M01.5): seletor de empresa no cabeçalho e seletor de painel convertido em botão de setor.
