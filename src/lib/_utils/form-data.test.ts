/**
 * Testes do estado e dos utilitários comuns das Server Actions de escrita.
 *
 * @module form-data.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';

import { echo, formText, formVersion } from './form-data';
const formOf = (entries: [string, string | Blob][]) => {
    const form = new FormData();
    for (const [key, value] of entries) form.append(key, value);
    return form;
};

describe('formText', () => {
    it('devolve o texto do campo, e vazio quando falta ou não é texto', () => {
        const form = formOf([
            ['name', 'Ana'],
            ['file', new Blob(['x'])],
        ]);
        expect(formText(form, 'name')).toBe('Ana');
        expect(formText(form, 'missing')).toBe('');
        expect(formText(form, 'file')).toBe('');
    });
});

describe('formVersion', () => {
    it.each([
        ['0', 0],
        ['7', 7],
        [String(Number.MAX_SAFE_INTEGER), Number.MAX_SAFE_INTEGER],
    ])('"%s" vale %s', (text, version) => {
        expect(formVersion(formOf([['v', text]]), 'v')).toBe(version);
    });

    it.each(['', '-1', '1.5', '1e3', ' 2', 'abc', String(Number.MAX_SAFE_INTEGER + 1)])(
        '"%s" não é versão',
        text => {
            expect(formVersion(formOf([['v', text]]), 'v')).toBeNull();
        },
    );

    it('campo ausente não é versão', () => {
        expect(formVersion(new FormData(), 'v')).toBeNull();
    });
});

describe('echo', () => {
    it('agrupa os textos por campo, com os repetidos em lista, e deixa os arquivos de fora', () => {
        const form = formOf([
            ['roles', 'owner'],
            ['roles', 'sales'],
            ['name', 'Ana'],
            ['file', new Blob(['x'])],
        ]);
        expect(echo(form)).toEqual({ roles: ['owner', 'sales'], name: ['Ana'] });
    });
});
