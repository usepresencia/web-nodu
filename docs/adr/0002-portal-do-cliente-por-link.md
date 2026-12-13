# 0002. Portal do cliente por link secreto, fora do login central

## Contexto

O portal do cliente é aberto por link secreto com senha opcional e precisa continuar aceitando os links e senhas já entregues. A decisão sobre o acesso, o hash e as senhas está na ADR 0003 da api-nodu.

## Decisão

- O web-nodu serve `/c/<codigo>` fora do fluxo do login central, com sessão própria do portal em cookie `httpOnly`.
- O domínio antigo redireciona `/c/*` com 301 para o novo, preservando o caminho.

## Consequências

- O proxy trata `/c/*` como rota pública, e a autorização de cada chamada fica na API.

## Status

Proposta (13/12/2026).
