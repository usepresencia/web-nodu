/**
 * Testes do cookie com a última empresa usada.
 *
 * @module tenant-cookie.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { TENANT_COOKIE, TENANT_COOKIE_OPTIONS, tenantId } from './tenant-cookie';

const COMPANY = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';

describe('tenant-cookie', () => {
    it('o cookie se chama nodu-tenant, com as mesmas opções do nodu-panel', () => {
        expect(TENANT_COOKIE).toBe('nodu-tenant');
        expect(TENANT_COOKIE_OPTIONS).toEqual({ path: '/', maxAge: 31536000, sameSite: 'lax' });
    });

    it('só aceita UUID v4', () => {
        expect(tenantId(COMPANY)).toBe(COMPANY);
        expect(tenantId('presencia')).toBeUndefined();
        expect(tenantId('')).toBeUndefined();
        expect(tenantId(undefined)).toBeUndefined();
    });

    it('devolve o id em minúsculas', () => {
        expect(tenantId(COMPANY.toUpperCase())).toBe(COMPANY);
    });
});
