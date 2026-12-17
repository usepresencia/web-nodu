/**
 * Testes dos textos que o histórico mostra para a marca e o checklist.
 *
 * @module version-values.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { formatBrandValue, formatChecklistValue, formatProductValue } from './version-values';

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

describe('formatProductValue', () => {
    it('mostra o preço em reais e o uso', () => {
        expect(formatProductValue({ priceCents: 123456, active: true }).replace(/ /g, ' ')).toBe(
            'Preço: R$ 1.234,56\nEm uso',
        );
        expect(formatProductValue({ priceCents: 0, active: false }).replace(/ /g, ' ')).toBe(
            'Preço: R$ 0,00\nFora de uso',
        );
    });

    it('preço nulo aparece como sem preço', () => {
        expect(formatProductValue({ priceCents: null, active: true })).toBe(
            'Preço: Sem preço\nEm uso',
        );
    });

    it('valor fora do formato não quebra a tela', () => {
        expect(formatProductValue({ priceCents: 'x' })).toBe('Valor não reconhecido.');
    });
});
