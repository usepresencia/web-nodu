/**
 * Testes dos textos do prazo.
 *
 * @module deadline-labels.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { formatDeadline, UNIT_LABELS } from './deadline-labels';

describe('formatDeadline', () => {
    it.each([
        [1, 'business_hours', '1 hora útil'],
        [2, 'business_hours', '2 horas úteis'],
        [1, 'business_days', '1 dia útil'],
        [5, 'business_days', '5 dias úteis'],
        [1, 'calendar_days', '1 dia corrido'],
        [3, 'calendar_days', '3 dias corridos'],
    ] as const)('%i %s vira "%s"', (offset, unit, text) => {
        expect(formatDeadline(offset, unit)).toBe(text);
    });
});

describe('UNIT_LABELS', () => {
    it('nomeia as três unidades para o campo', () => {
        expect(UNIT_LABELS).toEqual({
            business_hours: 'Horas úteis',
            business_days: 'Dias úteis',
            calendar_days: 'Dias corridos',
        });
    });
});
