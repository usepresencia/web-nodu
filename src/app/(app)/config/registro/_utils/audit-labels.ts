/**
 * Rótulos e campos técnicos do registro de alterações.
 *
 * @module audit-labels
 * @author presencia.com.br
 */
/** Rótulos das entidades auditadas. */
export const OBJECTS: Record<string, string> = {
    profiles: 'um usuário',
    config: 'a configuração',
    product: 'o produto',
    holiday: 'um feriado',
    deadline_rule: 'a regra de prazo',
};
/** Nome de cada chave de configuração, no lugar do nome que as outras entidades têm. */
export const SETTING_LABELS: Record<string, string> = {
    brand: 'identidade',
    publication_checklist: 'checklist de publicação',
    business_hours: 'expediente',
};
/** Verbos das ações auditadas. */
export const ACTIONS: Record<string, string> = {
    insert: 'criou',
    update: 'alterou',
    delete: 'removeu',
};
/** Campos técnicos que mudam sozinhos e não interessam a ninguém (RN-035). */
export const NOISE = new Set(['updatedAt', 'createdAt', 'authSub', 'firebaseUid']);
/** Rótulos dos campos auditados. */
export const FIELD_LABELS: Record<string, string> = {
    name: 'nome',
    roles: 'papéis',
    active: 'ativo',
    archivedAt: 'arquivamento',
    hiddenScreens: 'telas ocultas',
    email: 'e-mail',
    priceCents: 'preço',
    value: 'valor',
    date: 'data',
    offset: 'prazo',
    unit: 'unidade',
    role: 'papel',
    event: 'evento',
    code: 'código',
    agency: 'agência',
    contact: 'contato',
    start: 'início',
    end: 'fim',
    items: 'itens',
};
