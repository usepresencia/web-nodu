/**
 * Testes do papel principal enviado ao login central.
 *
 * @module product-role.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { productRole } from './product-role';

describe('productRole', () => {
    it.each([
        [['sales', 'owner'], 'owner'],
        [['performance', 'strategy', 'sales'], 'strategy'],
        [['performance', 'sales'], 'sales'],
        [['performance'], 'performance'],
        [[], null],
    ] as const)('%j → %s', (roles, expected) => {
        expect(productRole(roles)).toBe(expected);
    });
});
