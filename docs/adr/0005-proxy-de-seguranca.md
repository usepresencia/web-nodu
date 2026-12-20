# 0005. Proxy de segurança

## Contexto

O M01.7 (RNF-003, RNF-004, RNF-005, RNF-007) pediu cabeçalhos, CSP com nonce, limite de tentativas e erros sem detalhe interno no web. O desenho está em `api-nodu/docs/superpowers/specs/2026-12-17-m01-7-seguranca-observabilidade-design.md`. O `proxy.ts` do Next é o único ponto por onde toda requisição passa.

## Decisão

- Limite de tentativas por escopo e por IP, contado no Redis (`web-nodu:rl:<escopo>:<ip>`): `login` (30 por minuto, na rota de login) e `action` (120 por minuto, em requisição com o cabeçalho `next-action`). O resto não conta. A contagem é uma transação `MULTI` (`INCR`, `EXPIRE NX`, `TTL`; exige Redis 7). Com o Redis fora do ar a requisição passa e o erro é registrado.
- O IP é o último valor de `x-forwarded-for`. Ele serve só ao limite e ao registro de acesso; nenhuma decisão de acesso depende dele.
- O 429 tem três formatos, porque o cliente decide pelo tipo de requisição: `text/plain` para Server Action (o cliente do Next só repassa a mensagem de uma action que falha com esse tipo exato, e o `error.tsx` a reconhece pela mensagem), HTML para navegação de página e JSON para o resto. Todos levam `Retry-After`.
- O `correlationId` é sempre novo: um id vindo de fora não entra nos logs. Ele vai na resposta e no pedido repassado.
- CSP montada no `proxy.ts` com nonce por requisição, e não em `next.config`, que não permite nonce. O nonce e a CSP também vão no pedido repassado, de onde o Next tira o nonce dos scripts. `connection()` no layout raiz torna toda página dinâmica, porque página pré-renderizada não tem nonce.
- Cabeçalhos em toda resposta: `X-Content-Type-Options`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy` e, só em produção, `Strict-Transport-Security` (para não prender o localhost em HTTPS). `form-action` libera o app e o login central, para o redirecionamento do OIDC funcionar.
- A checagem do `proxy` é otimista (só a presença do cookie de sessão); quem autoriza é a api-nodu.
- Exceção à regra de cor (convenção 7.4): a página do 429 é HTML avulso, sem o CSS do tema, então repete as cores da marca em hexadecimal (`#ede8d0`, `#27292b`, `#6b6b65`) e fica isenta do `check-tokens`, junto com `globals.css`. O estilo vai num `<style>` com o nonce do pedido, porque a CSP bloqueia estilo inline sem ele. A exceção vale só para esse arquivo.

## Consequências

- Rota ou escopo novo de limite entra em `rateLimitFor`, com o texto de 429 compartilhado.
- Toda página é dinâmica; o custo é aceito em troca do nonce.
- Mudar uma cor da marca exige atualizar também a página do 429, que o `check-tokens` não vigia.

## Status

Aceita (17/12/2026), registrando o que o M01.7 entregou.
