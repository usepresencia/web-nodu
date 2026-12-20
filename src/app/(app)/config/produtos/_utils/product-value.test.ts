/**
 * Testes da formatação do histórico.
 * @module product-value.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { formatProductValue } from './product-value';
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
