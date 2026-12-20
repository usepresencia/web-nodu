/**
 * Testes do texto editável do checklist.
 *
 * @module checklist-text.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { checklistText } from './checklist-text';

describe('checklistText', () => {
    it('escreve uma linha "código | nome" por item', () => {
        expect(
            checklistText([
                { id: 'dominio', name: 'Domínio apontado' },
                { id: 'ssl', name: 'SSL ativo' },
            ]),
        ).toBe('dominio | Domínio apontado\nssl | SSL ativo');
    });
});
