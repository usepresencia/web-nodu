/**
 * Testes das diferenças entre campos do registro.
 *
 * @module audit-diff.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { changedFields } from './audit-diff';

describe('Diferenças dos campos', () => {
    it('RNF-014: campos alterados vazio sem os dois lados', () => {
        expect(changedFields(null, { a: 1 })).toEqual([]);
    });

    it('RNF-014: marca como técnico o campo sem rótulo', () => {
        expect(changedFields({ name: 'a', foo: 1 }, { name: 'b', foo: 2 })).toEqual([
            { field: 'nome', from: 'a', to: 'b', technical: false },
            { field: 'foo', from: '1', to: '2', technical: true },
        ]);
    });

    describe('changedFields: bordas', () => {
        it('campo que só existe no antes aparece como esvaziado', () => {
            expect(changedFields({ name: 'Ana', apelido: 'Aninha' }, { name: 'Ana' })).toEqual([
                { field: 'apelido', from: 'Aninha', to: 'vazio', technical: true },
            ]);
        });

        it('valores iguais, inclusive vetores, não contam como mudança', () => {
            expect(
                changedFields(
                    { roles: ['sales'], active: true },
                    { roles: ['sales'], active: true },
                ),
            ).toEqual([]);
        });
    });
    it('rótulos dos campos evento e código', () => {
        expect(changedFields({ event: 'a', code: 'x' }, { event: 'b', code: 'y' })).toEqual([
            { field: 'evento', from: 'a', to: 'b', technical: false },
            { field: 'código', from: 'x', to: 'y', technical: false },
        ]);
    });
});
