/**
 * Testes da formatação de data e hora.
 *
 * @module format-date.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { formatDate, formatShortDateTime } from './format-date';

describe('formatDate', () => {
    it('mostra dia/mês/ano e hora:minuto no horário de São Paulo, sem vírgula', () => {
        expect(formatDate('2026-12-14T15:30:00.000Z')).toBe('14/12/2026 12:30');
    });

    it('vira o dia pelo fuso e completa os zeros', () => {
        expect(formatDate('2026-01-01T02:05:00.000Z')).toBe('31/12/2025 23:05');
    });
});

describe('formatShortDateTime', () => {
    it('mostra dia/mês e a hora no horário de São Paulo, sem o ano', () => {
        expect(formatShortDateTime('2026-12-14T15:30:00.000Z')).toBe('14/12 às 12:30');
        expect(formatShortDateTime('2026-01-01T02:05:00.000Z')).toBe('31/12 às 23:05');
    });
});
