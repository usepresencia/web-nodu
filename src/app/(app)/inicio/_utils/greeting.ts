/**
 * Saudação, data por extenso e primeiro nome do Início, no horário de Brasília.
 *
 * @module greeting
 * @author presencia.com.br
 */
import { APP_TIME_ZONE } from '@/lib/_utils/time-zone';

const TIME_ZONE = APP_TIME_ZONE;

const hourFormat = new Intl.DateTimeFormat('pt-BR', {
    timeZone: TIME_ZONE,
    hour: 'numeric',
    hourCycle: 'h23',
});

const dateFormat = new Intl.DateTimeFormat('pt-BR', {
    timeZone: TIME_ZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
});

/** "Bom dia" até 11h59, "Boa tarde" das 12h às 17h59 e "Boa noite" depois, em Brasília. */
export function greeting(now: Date): 'Bom dia' | 'Boa tarde' | 'Boa noite' {
    const hour = Number(hourFormat.format(now));
    if (hour < 12) return 'Bom dia';
    return hour < 18 ? 'Boa tarde' : 'Boa noite';
}

/** Data por extenso em Brasília, como "quarta-feira, 16 de dezembro". */
export function longDate(now: Date): string {
    return dateFormat.format(now);
}

/** Primeira palavra do nome. */
export function firstName(name: string): string {
    return name.trim().split(/\s+/)[0];
}
