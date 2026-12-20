# 0006. Login e sessão

## Contexto

O login da NODU é central (OIDC, `@usepresencia/auth`) e multiempresa (ADR 0012 da api-nodu). O callback do web conclui o login, e a sessão guarda tokens e cookies da NODU (`nodu-tenant`, `nodu-panel`).

## Decisão

- Sessão encerrada: a tela "Sua sessão terminou" oferece "Entrar de novo" pela saída completa (sessão, tokens e cookies da NODU apagados e logout no login central). Assim nenhum resto da sessão velha volta.
- Falha de login sem nova tentativa: `TENANT_REQUIRED` (nenhuma empresa escolhida) e `ACCESS_DENIED` com empresa (empresa recusada) mandam a pessoa à tela de produtos do login central para escolher. O web nunca tenta de novo sozinho, para não entrar em laço. Se a empresa recusada é a do cookie `nodu-tenant`, o cookie é apagado.
- `LOGIN_INVALID` e as demais falhas vão a telas de erro próprias; só a falha inesperada é registrada (nome do erro, sem segredo). `ACCESS_DENIED` sem empresa leva a "Seu acesso ainda não foi liberado", com a saída completa e o atalho para escolher outra empresa.
- Registro do login sem bloquear: depois do login, o callback informa à api-nodu o IP e o navegador (o que também confirma o vínculo e cria o perfil). Só a recusa da api-nodu muda o destino (acesso negado). Qualquer outra falha é registrada e ignorada, e a pessoa entra normalmente (RN-036). Os dados são cortados em tamanho máximo e omitidos quando faltam.
- O caminho de login é decidido no `proxy`: na raiz, com `empresa` válida (a tela de produtos leva a `/?empresa=<id>`), o login já vai com a empresa; senão leva o caminho pedido de volta, depois de validado.

## Consequências

- Tela nova de erro de login precisa dizer se oferece tentar de novo ou escolher empresa; o padrão é nunca repetir sozinho.
- O registro do login pode falhar sem que ninguém perceba na tela; o log do servidor é o lugar de ver.

## Status

Aceita (17/12/2026), registrando decisões do M01.5 ao M01.7.
