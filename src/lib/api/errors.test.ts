/**
 * Testes do erro da api-nodu.
 *
 * @module errors.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { ApiError } from './errors';

describe('ApiError', () => {
    it('sem erros por campo, fieldErrors é vazio', () => {
        expect(new ApiError(500, 'X', 'm').fieldErrors).toEqual({});
    });

    it('guarda os erros por campo informados', () => {
        const error = new ApiError(400, 'VALIDATION_ERROR', 'm', { name: ['curto'] });
        expect(error.fieldErrors).toEqual({ name: ['curto'] });
    });
});
