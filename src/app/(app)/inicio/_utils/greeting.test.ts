/**
 * Testes da saudação, da data por extenso e do primeiro nome.
 *
 * @module greeting.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { firstName, greeting, longDate } from './greeting';

describe('greeting', () => {
    it.each([
        ['2026-12-16T14:59:00Z', 'Bom dia'],
        ['2026-12-16T15:00:00Z', 'Boa tarde'],
        ['2026-12-16T20:59:00Z', 'Boa tarde'],
        ['2026-12-16T21:00:00Z', 'Boa noite'],
        ['2026-12-16T02:30:00Z', 'Boa noite'],
        ['2026-12-16T09:00:00Z', 'Bom dia'],
    ])('RF-013: %s em Brasília é %s', (iso, expected) => {
        expect(greeting(new Date(iso))).toBe(expected);
    });
});

describe('longDate', () => {
    it('RF-013: data por extenso no fuso de Brasília', () => {
        expect(longDate(new Date('2026-12-16T13:00:00Z'))).toBe('quarta-feira, 16 de dezembro');
    });

    it('perto da meia-noite em UTC ainda é o dia anterior em Brasília', () => {
        expect(longDate(new Date('2026-12-16T02:30:00Z'))).toBe('terça-feira, 15 de dezembro');
    });
});

describe('firstName', () => {
    it.each([
        ['Ana Paula Souza', 'Ana'],
        ['  Bruno  ', 'Bruno'],
    ])('%j vira %j', (name, expected) => {
        expect(firstName(name)).toBe(expected);
    });
});
