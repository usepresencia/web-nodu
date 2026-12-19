/**
 * Testes dos limites da formatação de valores do registro.
 *
 * @module audit-values.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { FORMATS } from './audit-values';

describe('Listas do registro', () => {
    it('RNF-014: conserva o primeiro nome inteiro mesmo acima de 60 caracteres', () => {
        expect(FORMATS.items(['a'.repeat(61), 'Outro'])).toBe(`${'a'.repeat(61)}, e mais 1`);
    });
    it('RNF-014: lista vazia aparece como vazio', () => {
        expect(FORMATS.items([])).toBe('vazio');
    });
});
