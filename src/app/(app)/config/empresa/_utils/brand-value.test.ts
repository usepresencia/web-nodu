/**
 * Testes da formatação do histórico.
 * @module brand-value.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { formatBrandValue } from './brand-value';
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
