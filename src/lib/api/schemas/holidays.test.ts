/**
 * Testes do schema dos feriados.
 *
 * @module holidays.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { holidaySchema, holidaysSchema, type Holiday } from './holidays';

const national: Holiday = {
    id: null,
    date: '2026-12-25',
    name: 'Natal',
    national: true,
    archivedAt: null,
};

const company: Holiday = {
    id: '6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d5e',
    date: '2026-12-24',
    name: 'Recesso',
    national: false,
    archivedAt: '2026-12-17T12:00:00.000Z',
};

describe('holidaysSchema', () => {
    it('aceita feriado nacional e da empresa', () => {
        const body = { holidays: [national, company] };
        expect(holidaysSchema.parse(body)).toEqual(body);
    });

    it('recusa feriado sem data', () => {
        expect(holidaySchema.safeParse({ ...national, date: undefined }).success).toBe(false);
    });
});
