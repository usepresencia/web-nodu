/**
 * Testes dos textos que o histórico mostra para a marca e o checklist.
 *
 * @module version-values.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { formatBrandValue, formatChecklistValue } from './version-values';

describe('formatBrandValue', () => {
    it('mostra agência e contato', () => {
        expect(formatBrandValue({ agency: 'Aurora', contact: 'a@x.com' })).toBe(
            'Agência: Aurora\nContato: a@x.com',
        );
    });

    it('contato vazio aparece como não informado', () => {
        expect(formatBrandValue({ agency: 'Aurora', contact: '' })).toBe(
            'Agência: Aurora\nContato: não informado',
        );
    });

    it('valor fora do formato não quebra a tela', () => {
        expect(formatBrandValue(42)).toBe('Valor não reconhecido.');
    });
});

describe('formatChecklistValue', () => {
    it('mostra uma linha "código | nome" por item', () => {
        expect(formatChecklistValue([{ id: 'ssl', name: 'SSL ativo' }])).toBe('ssl | SSL ativo');
    });

    it('valor fora do formato não quebra a tela', () => {
        expect(formatChecklistValue({})).toBe('Valor não reconhecido.');
    });
});
