/**
 * Tradução das linhas do registro de alterações em frases em português (RNF-014).
 *
 * @module audit-sentence
 * @author presencia.com.br
 */
import { toReal } from '@/lib/_utils/money';
import type { Change } from '@/lib/api/schemas/audit';
import type { DeadlineUnit } from '@/lib/api/schemas/deadline-rules';
import type { Role } from '@/lib/api/schemas/me';
import { UNIT_LABELS } from '../../_utils/deadline-labels';
import { ROLE_LABELS } from '../../_utils/role-labels';

const OBJECTS: Record<string, string> = {
    profiles: 'um usuário',
    config: 'a configuração',
    product: 'o produto',
    holiday: 'um feriado',
    deadline_rule: 'a regra de prazo',
};
/** Nome de cada chave de configuração, no lugar do nome que as outras entidades têm. */
const SETTING_LABELS: Record<string, string> = {
    brand: 'identidade',
    publication_checklist: 'checklist de publicação',
    business_hours: 'expediente',
};
const ACTIONS: Record<string, string> = { insert: 'criou', update: 'alterou', delete: 'removeu' };
/** Campos técnicos que mudam sozinhos e não interessam a ninguém (RN-035). */
const NOISE = new Set(['updatedAt', 'createdAt', 'authSub', 'firebaseUid']);
const FIELD_LABELS: Record<string, string> = {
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
};
const show = (value: unknown): string =>
    value === null || value === undefined || value === ''
        ? 'vazio'
        : typeof value === 'object'
          ? 'alterado'
          : /^\d{4}-\d{2}-\d{2}T/.test(String(value))
            ? 'preenchido'
            : String(value).slice(0, 60);

const LOCAL_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
/** Campos cujo valor tem forma própria de aparecer. */
const FORMATS: Record<string, (value: unknown) => string> = {
    priceCents: value => (typeof value === 'number' ? toReal(value) : 'sem preço'),
    value: value => (value === null || value === undefined ? 'padrão' : show(value)),
    date: value => String(value).replace(LOCAL_DATE, '$3/$2/$1'),
    unit: value => UNIT_LABELS[value as DeadlineUnit] ?? show(value),
    role: value => ROLE_LABELS[value as Role] ?? show(value),
};

/** Um campo que mudou, com os valores já em texto curto. */
export type ChangedField = { field: string; from: string; to: string; technical: boolean };

/** Lista os campos que mudaram de verdade, ignorando os técnicos. */
export function changedFields(
    before: Record<string, unknown> | null,
    after: Record<string, unknown> | null,
): ChangedField[] {
    if (!before || !after) return [];
    return [...new Set([...Object.keys(before), ...Object.keys(after)])]
        .filter(
            key => !NOISE.has(key) && JSON.stringify(before[key]) !== JSON.stringify(after[key]),
        )
        .map(key => ({
            field: FIELD_LABELS[key] ?? key.replaceAll('_', ' '),
            from: (FORMATS[key] ?? show)(before[key]),
            to: (FORMATS[key] ?? show)(after[key]),
            technical: !FIELD_LABELS[key],
        }));
}

/** Frase pronta da linha do registro; devolve null quando só houve ruído técnico. */
export function auditSentence(
    change: Pick<Change, 'entity' | 'action' | 'before' | 'after'>,
): { sentence: string; detail: string } | null {
    const object = OBJECTS[change.entity] ?? change.entity.replaceAll('_', ' ');
    const action = ACTIONS[change.action] ?? change.action;
    const field = (key: string) => change.after?.[key] ?? change.before?.[key];
    const label = change.entity === 'config' ? SETTING_LABELS[String(field('key'))] : field('name');
    const name = label ? ` “${String(label).slice(0, 60)}”` : '';
    const sentence = `${action} ${object}${name}`;
    if (change.action !== 'update') return { sentence, detail: '' };
    const fields = changedFields(change.before, change.after);
    if (!fields.length) return null;
    const main = fields.filter(f => !f.technical).slice(0, 3);
    const detail = (main.length ? main : fields.slice(0, 2))
        .map(f => `${f.field}: ${f.from} → ${f.to}`)
        .join('; ');
    return { sentence, detail };
}
