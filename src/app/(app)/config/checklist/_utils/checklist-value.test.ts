/**
 * Testes da formatação do histórico.
 * @module checklist-value.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { formatChecklistValue } from './checklist-value';
describe('formatChecklistValue', () => {
    it('mostra uma linha "código | nome" por item', () => {
        expect(formatChecklistValue([{ id: 'ssl', name: 'SSL ativo' }])).toBe('ssl | SSL ativo');
    });

    it('valor fora do formato não quebra a tela', () => {
        expect(formatChecklistValue({})).toBe('Valor não reconhecido.');
    });
});
