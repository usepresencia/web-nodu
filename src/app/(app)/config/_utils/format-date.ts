/**
 * Formatação de data e hora em pt-BR (horário de São Paulo).
 *
 * @module format-date
 * @author presencia.com.br
 */
import { APP_TIME_ZONE } from '@/lib/_utils/time-zone';

const formatter = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: APP_TIME_ZONE,
});

/** Partes da data no horário de São Paulo, já com os zeros à esquerda. */
function parts(iso: string) {
    const found = formatter.formatToParts(new Date(iso));
    const part = (type: Intl.DateTimeFormatPartTypes) =>
        found.find(p => p.type === type)?.value ?? '';
    return {
        day: part('day'),
        month: part('month'),
        year: part('year'),
        hour: part('hour'),
        minute: part('minute'),
    };
}

/** Formata uma data ISO como `14/12/2026 12:30`, sem depender do separador que o ICU usa. */
export function formatDate(iso: string): string {
    const { day, month, year, hour, minute } = parts(iso);
    return `${day}/${month}/${year} ${hour}:${minute}`;
}

/** Formata uma data ISO como `14/12 às 12:30`: dia, mês e hora, sem o ano. */
export function formatShortDateTime(iso: string): string {
    const { day, month, hour, minute } = parts(iso);
    return `${day}/${month} às ${hour}:${minute}`;
}
