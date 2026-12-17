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
    event: 'evento',
    code: 'código',
    agency: 'agência',
    contact: 'contato',
    start: 'início',
    end: 'fim',
    items: 'itens',
};
const show = (value: unknown): string =>
    value === null || value === undefined || value === ''
        ? 'vazio'
        : typeof value === 'object'
          ? 'alterado'
          : /^\d{4}-\d{2}-\d{2}T/.test(String(value))
            ? 'preenchido'
            : String(value).slice(0, 60);

const MAX_TEXT = 60;

/** Os nomes inteiros que cabem em 60 caracteres, mais "e mais N" para os que ficaram de fora. */
function wholeNames(names: readonly string[]): string {
    if (names.length === 0) return 'vazio';
    const shown: string[] = [];
    let length = 0;
    for (const name of names) {
        const next = length + (shown.length ? 2 : 0) + name.length;
        if (shown.length > 0 && next > MAX_TEXT) break;
        shown.push(name);
        length = next;
    }
    const rest = names.length - shown.length;
    return rest > 0 ? `${shown.join(', ')}, e mais ${rest}` : shown.join(', ');
}

const namesOf = (list: readonly unknown[]): string[] =>
    list.map(item => String((isRecord(item) ? item.name : item) ?? ''));

/** O valor de uma configuração em texto: os campos rotulados, ou os nomes dos itens da lista. */
function showSetting(value: object): string {
    return Array.isArray(value)
        ? wholeNames(namesOf(value))
        : Object.entries(value)
              .map(([key, field]) => `${FIELD_LABELS[key] ?? key}: ${show(field)}`)
              .join(', ');
}

const LOCAL_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
/** Campos cujo valor tem forma própria de aparecer. */
const FORMATS: Record<string, (value: unknown) => string> = {
    priceCents: value => (typeof value === 'number' ? toReal(value) : 'sem preço'),
    value: value =>
        value === null || value === undefined
            ? 'padrão'
            : typeof value === 'object'
              ? showSetting(value)
              : show(value),
    items: value => wholeNames(value as string[]),
    date: value => String(value).replace(LOCAL_DATE, '$3/$2/$1'),
    unit: value => UNIT_LABELS[value as DeadlineUnit] ?? show(value),
    role: value => ROLE_LABELS[value as Role] ?? show(value),
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

/** Abre o valor de uma configuração em campos próprios, para mostrar só o que mudou nele. */
function spreadValue(row: Record<string, unknown>): Record<string, unknown> {
    const { value, ...rest } = row;
    if (isRecord(value)) return { ...rest, ...value };
    return { ...rest, items: namesOf(value as unknown[]) };
}

/** Os dois lados de uma configuração com valor, abertos em campos; sem valor num dos lados, como vieram. */
function spreadSetting(
    before: Record<string, unknown> | null,
    after: Record<string, unknown> | null,
): [Record<string, unknown> | null, Record<string, unknown> | null] {
    const hasValue = (row: Record<string, unknown> | null) =>
        isRecord(row?.value) || Array.isArray(row?.value);
    return before && after && hasValue(before) && hasValue(after)
        ? [spreadValue(before), spreadValue(after)]
        : [before, after];
}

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
    const [before, after] =
        change.entity === 'config'
            ? spreadSetting(change.before, change.after)
            : [change.before, change.after];
    const fields = changedFields(before, after);
    if (!fields.length) return null;
    const main = fields.filter(f => !f.technical).slice(0, 3);
    const detail = (main.length ? main : fields.slice(0, 2))
        .map(f => `${f.field}: ${f.from} → ${f.to}`)
        .join('; ');
    return { sentence, detail };
}
