/**
 * Formatação dos valores do registro de alterações.
 *
 * @module audit-values
 * @author presencia.com.br
 */
import { toReal } from '@/lib/_utils/money';
import type { DeadlineUnit } from '@/lib/api/schemas/deadline-rules';
import type { Role } from '@/lib/api/schemas/me';
import { UNIT_LABELS } from '../../_utils/deadline-labels';
import { ROLE_LABELS } from '../../_utils/role-labels';

import { FIELD_LABELS } from './audit-labels';

/** Limite compartilhado dos textos do registro. */
export const MAX_TEXT = 60;

/** Representa um valor em texto curto. */
export const show = (value: unknown): string =>
    value === null || value === undefined || value === ''
        ? 'vazio'
        : typeof value === 'object'
          ? 'alterado'
          : /^\d{4}-\d{2}-\d{2}T/.test(String(value))
            ? 'preenchido'
            : String(value).slice(0, MAX_TEXT);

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

/** Extrai os nomes dos itens de uma lista. */
export const namesOf = (list: readonly unknown[]): string[] =>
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
export const FORMATS: Record<string, (value: unknown) => string> = {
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

/** Identifica objetos de campos. */
export const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);
