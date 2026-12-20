/**
 * Testes do schema dos produtos do catálogo.
 *
 * @module products.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { productsSchema, type Product } from './products';

const product: Product = {
    code: 'pulso',
    name: 'Pulso',
    method: 'pulso',
    kind: 'monthly',
    priceCents: 149000,
    active: true,
    sortOrder: 1,
    version: 3,
};

describe('productsSchema', () => {
    it('aceita a lista de GET /products', () => {
        expect(productsSchema.parse({ products: [product] })).toEqual({ products: [product] });
    });

    it('aceita preço ainda não informado', () => {
        expect(
            productsSchema.safeParse({ products: [{ ...product, priceCents: null }] }).success,
        ).toBe(true);
    });

    it('recusa preço fracionado ou negativo', () => {
        for (const priceCents of [1490.5, -1]) {
            expect(
                productsSchema.safeParse({ products: [{ ...product, priceCents }] }).success,
            ).toBe(false);
        }
    });

    it('recusa produto sem código', () => {
        expect(
            productsSchema.safeParse({ products: [{ ...product, code: undefined }] }).success,
        ).toBe(false);
    });
});
