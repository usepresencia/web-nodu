/**
 * Ano dos feriados: o atual e o seguinte, a partir da data em São Paulo.
 *
 * @module years
 * @author presencia.com.br
 */
import { APP_TIME_ZONE } from '@/lib/_utils/time-zone';

const MIN_YEAR = 2000;
const MAX_YEAR = 2100;

const yearFormatter = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    timeZone: APP_TIME_ZONE,
});

/** Ano do instante no horário de São Paulo. */
export function saoPauloYear(now: Date): number {
    return Number(yearFormatter.format(now));
}

/** Anos do seletor: o atual e o seguinte, mais o escolhido quando está fora deles, em ordem. */
export function yearOptions(now: Date, selected: number): number[] {
    const current = saoPauloYear(now);
    return [...new Set([current, current + 1, selected])].sort((a, b) => a - b);
}

/** Ano pedido em `?ano=` quando é um inteiro de 2000 a 2100; o atual nos demais casos. */
export function holidayYear(raw: string | undefined, now: Date): number {
    const year = raw !== undefined && /^\d{4}$/.test(raw) ? Number(raw) : NaN;
    return year >= MIN_YEAR && year <= MAX_YEAR ? year : saoPauloYear(now);
}
