/**
 * Textos das unidades e do prazo de uma regra.
 *
 * @module deadline-labels
 * @author presencia.com.br
 */
import type { DeadlineUnit } from '@/lib/api/schemas/deadline-rules';

/** Nome de cada unidade no campo de escolha. */
export const UNIT_LABELS: Record<DeadlineUnit, string> = {
    business_hours: 'Horas úteis',
    business_days: 'Dias úteis',
    calendar_days: 'Dias corridos',
};

const FORMS: Record<DeadlineUnit, readonly [singular: string, plural: string]> = {
    business_hours: ['hora útil', 'horas úteis'],
    business_days: ['dia útil', 'dias úteis'],
    calendar_days: ['dia corrido', 'dias corridos'],
};

/** Prazo por extenso, como "1 hora útil" ou "2 dias úteis". */
export function formatDeadline(offset: number, unit: DeadlineUnit): string {
    const [singular, plural] = FORMS[unit];
    return `${offset} ${offset === 1 ? singular : plural}`;
}
