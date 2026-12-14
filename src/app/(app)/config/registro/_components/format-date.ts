/**
 * Formatação de data e hora do registro em pt-BR (horário de São Paulo).
 *
 * @module format-date
 * @author presencia.com.br
 */
const formatter = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'America/Sao_Paulo',
});

/** Formata uma data ISO como `14/12/2026 12:30`, sem depender do separador que o ICU usa. */
export function formatDate(iso: string): string {
    const part = (type: Intl.DateTimeFormatPartTypes) =>
        formatter.formatToParts(new Date(iso)).find(p => p.type === type)?.value ?? '';
    return `${part('day')}/${part('month')}/${part('year')} ${part('hour')}:${part('minute')}`;
}
