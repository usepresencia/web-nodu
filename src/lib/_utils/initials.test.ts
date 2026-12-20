/**
 * Testes das iniciais do avatar.
 *
 * @module initials.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { initials } from './initials';

describe('initials', () => {
    it.each([
        ['Ana Paula Souza', 'AS'],
        ['Ana', 'A'],
        ['  ana   souza ', 'AS'],
        ['', ''],
        ['Élida Ramos', 'ÉR'],
    ])('%j vira %j', (name, expected) => {
        expect(initials(name)).toBe(expected);
    });
});
