/**
 * Testes das regras de cor fora dos tokens.
 *
 * @module token-rules.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { findTokenViolations } from './token-rules';

describe('findTokenViolations', () => {
    it.each([
        ['color: #E35336;', '#E35336'],
        ['color: rgb(0, 0, 0);', 'rgb('],
        ['className="bg-red-500"', 'bg-red-500'],
        ['className="bg-[oklch_0.5_0.1_20]"', 'bg-[oklch'],
        ['className="bg-white"', 'bg-white'],
    ])('acusa %s', (source, match) => {
        expect(findTokenViolations(source)).toEqual([{ line: 1, match }]);
    });

    it('aceita as classes semânticas do tema', () => {
        expect(findTokenViolations('className="bg-primary text-primary-foreground"')).toEqual([]);
    });

    it('informa a linha de cada violação', () => {
        expect(findTokenViolations('ok\nbg-black\nok')).toEqual([{ line: 2, match: 'bg-black' }]);
    });
});
