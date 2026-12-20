/**
 * Testes da conversão entre o texto em reais da tela e os centavos inteiros.
 *
 * @module money.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { toCents, toReal, toRealField } from './money';

const plain = (text: string) => text.replace(/ /g, ' ');

describe('toCents', () => {
    it.each([
        ['1.234,56', 123456],
        ['R$ 997', 99700],
        ['0,5', 50],
        ['0', 0],
        ['997', 99700],
        ['1.234', 123400],
        ['12,3', 1230],
        ['  1.000.000,01  ', 100000001],
        ['  ', null],
        ['', null],
    ])('"%s" vira %s', (input, cents) => {
        expect(toCents(input)).toEqual({ ok: true, cents });
    });

    it.each(['-5', 'R$ -5', '-0,50'])('"%s" recusa o negativo', input => {
        expect(toCents(input)).toEqual({ ok: false, message: 'O preço não pode ser negativo.' });
    });

    it.each(['abc', '1,234', '1,2,3', '1.23', '1..234', '12.34,5', ',5', '5,', '1e3'])(
        '"%s" é inválido',
        input => {
            expect(toCents(input)).toEqual({ ok: false, message: 'Preço inválido.' });
        },
    );
});

describe('toCents: limite', () => {
    it('aceita o máximo de 99.999.999.999 centavos', () => {
        expect(toCents('999.999.999,99')).toEqual({ ok: true, cents: 99_999_999_999 });
    });

    it.each(['1.000.000.000', '1.000.000.000,00', '1.000.000.000,01', '99999999999999999999'])(
        '"%s" passa do limite',
        input => {
            expect(toCents(input)).toEqual({
                ok: false,
                message: 'O preço passa do limite permitido.',
            });
        },
    );
});

describe('toReal', () => {
    it('formata em reais', () => {
        expect(plain(toReal(123456))).toBe('R$ 1.234,56');
        expect(plain(toReal(0))).toBe('R$ 0,00');
        expect(plain(toReal(50))).toBe('R$ 0,50');
        expect(plain(toReal(99_999_999_999))).toBe('R$ 999.999.999,99');
    });
});

describe('toRealField', () => {
    it('mostra o valor sem o símbolo, como o campo de edição lê', () => {
        expect(toRealField(123456)).toBe('1.234,56');
        expect(toRealField(0)).toBe('0,00');
    });
});

describe('ida e volta', () => {
    it.each([0, 50, 99700, 123456, 99_999_999_999])(
        'toCents(toRealField(%s)) devolve o valor',
        cents => {
            expect(toCents(toRealField(cents))).toEqual({ ok: true, cents });
        },
    );

    it.each([0, 50, 99700, 123456])('toCents(toReal(%s)) devolve o valor', cents => {
        expect(toCents(toReal(cents))).toEqual({ ok: true, cents });
    });
});
