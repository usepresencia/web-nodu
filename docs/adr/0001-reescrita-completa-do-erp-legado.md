# 0001. Reescrita completa do ERP legado como NODU

## Contexto

O ERP legado (`luizantoniotrx/erp-presencia`, Next.js + Supabase em JavaScript) está em produção e será substituído pela NODU, em `api-nodu` e `web-nodu`. A decisão completa, com contexto e consequências, está na ADR 0001 da api-nodu.

## Decisão

- O web-nodu é o BFF da NODU: o navegador nunca chama a API nem recebe token; páginas pedem `requireSession()` e escritas passam por Server Actions.
- O login da equipe é o login central (`@usepresencia/auth/web`).
- As telas são reescritas a partir do levantamento do legado (`api-nodu/docs/legado`), e a produção só troca quando toda a reescrita estiver pronta.

## Consequências

- Nenhuma tela do legado é copiada: cada uma é refeita com o tema NODU e os componentes do design system.
- A rota do portal `/c/<codigo>` é mantida para não quebrar links entregues (ADR 0002).

## Status

Aceita (13/12/2026).
