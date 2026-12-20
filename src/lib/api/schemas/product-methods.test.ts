/**
 * Testes dos contratos de leitura do catálogo da empresa.
 * @module product-methods.test
 * @author presencia.com.br
 */
import { expect, it } from 'vitest';
import { productMethodsSchema } from './product-methods';
import { productsSchema, productValueSchema } from './products';
it('listas vazias são respostas válidas', () => {
    expect(productMethodsSchema.parse({ methods: [] })).toEqual({ methods: [] });
    expect(productsSchema.parse({ products: [] })).toEqual({ products: [] });
});
it('aceita método próprio inativo e produto com metadados intactos', () => {
    const method = {
        id: '3c9d1e2f-4a5b-4c6d-8e7f-901a2b3c4d5e',
        code: 'proprio',
        name: 'Método próprio',
        active: false,
    };
    expect(productMethodsSchema.parse({ methods: [method] })).toEqual({ methods: [method] });
    const product = {
        code: 'produto',
        name: 'Produto',
        method: 'proprio',
        kind: 'monthly',
        priceCents: null,
        active: true,
        sortOrder: 2147483647,
        version: 0,
    };
    expect(productsSchema.parse({ products: [product] })).toEqual({ products: [product] });
    expect(productValueSchema.parse({ priceCents: null, active: true })).toEqual({
        priceCents: null,
        active: true,
    });
});
