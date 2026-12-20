/**
 * Testes do ano dos feriados.
 *
 * @module years.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { holidayYear, yearOptions } from './years';

const NOW = new Date('2026-12-17T15:00:00.000Z');

describe('saoPauloYear', () => {
    it('segue a data de São Paulo, não a UTC', () => {
        expect(holidayYear(undefined, new Date('2027-01-01T01:00:00.000Z'))).toBe(2026);
        expect(holidayYear(undefined, new Date('2027-01-01T03:00:00.000Z'))).toBe(2027);
    });
});

describe('yearOptions', () => {
    it('oferece o ano atual e o seguinte', () => {
        expect(yearOptions(NOW, 2026)).toEqual([2026, 2027]);
    });

    it('inclui o ano escolhido quando está fora do padrão, em ordem', () => {
        expect(yearOptions(NOW, 2030)).toEqual([2026, 2027, 2030]);
        expect(yearOptions(NOW, 2025)).toEqual([2025, 2026, 2027]);
    });
});

describe('holidayYear', () => {
    it('usa o ano pedido quando é válido e o atual quando falta ou não vale', () => {
        expect(holidayYear('2028', NOW)).toBe(2028);
        expect(holidayYear(undefined, NOW)).toBe(2026);
        expect(holidayYear('abc', NOW)).toBe(2026);
        expect(holidayYear('1999', NOW)).toBe(2026);
        expect(holidayYear('2101', NOW)).toBe(2026);
        expect(holidayYear('2027.5', NOW)).toBe(2026);
    });
});
