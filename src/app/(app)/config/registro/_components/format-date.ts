/**
 * Formatação de data e hora do registro em pt-BR (horário de São Paulo).
 *
 * @module format-date
 * @author presencia.com.br
 */
const formatter = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Sao_Paulo',
});

/** Formata uma data ISO como `14/12/2026 12:30`. */
export function formatDate(iso: string): string {
    return formatter.format(new Date(iso)).replace(',', '');
}
